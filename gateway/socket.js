const socketIo = require('socket.io');
const amqp = require('amqplib');
const axios = require('axios');

let io;
const socketMap = {}; // mapping of userId/captainId -> socket.id

async function connectRabbitMQ() {
    try {
        const connection = await amqp.connect(process.env.RABBIT_URL || 'amqp://localhost');
        const channel = await connection.createChannel();
        
        const queues = ['new-ride', 'ride-confirmed', 'ride-started', 'ride-ended'];
        for (const queue of queues) {
            await channel.assertQueue(queue);
            channel.consume(queue, (msg) => {
                if (msg !== null) {
                    try {
                        const data = JSON.parse(msg.content.toString());
                        // Expecting data to have { targetId: "...", event: "...", data: {...} }
                        // Or if it's broadcasting a new ride to multiple captains: { targetIds: ["..."], event: "...", data: {...} }
                        const targets = data.targetIds || (data.targetId ? [data.targetId] : []);
                        for (const targetId of targets) {
                            const targetSocketId = socketMap[targetId];
                            if (targetSocketId && io) {
                                io.to(targetSocketId).emit(data.event || queue, data.data || data);
                            }
                        }
                    } catch (e) {
                        console.error('Error parsing rabbitmq message in gateway socket:', e);
                    }
                    channel.ack(msg);
                }
            });
        }
        console.log('Gateway RabbitMQ connected for sockets');
    } catch (err) {
        console.error('RabbitMQ connection error in gateway:', err);
    }
}

function initializeSocket(server) {
    io = socketIo(server, {
        cors: {
            origin: '*',
            methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']
        }
    });

    io.on('connection', (socket) => {
        console.log(`Client connected: ${socket.id}`);

        socket.on('join', (data) => {
            const { userId, userType } = data;
            if (userId) {
                socketMap[userId] = socket.id;
                console.log(`User ${userId} joined as ${userType} on socket ${socket.id}`);
            }
        });

        socket.on('update-location-captain', async (data) => {
            const { userId, location } = data;
            if (!location || !location.ltd || !location.lng) return;
            try {
                // Forward location update to captain service directly since Gateway shouldn't touch DB
                await axios.patch(`http://localhost:3002/update-location`, { userId, location });
            } catch (err) {
                console.error('Error updating captain location via gateway socket:', err.message);
            }
        });

        socket.on('disconnect', () => {
            console.log(`Client disconnected: ${socket.id}`);
            for (const key in socketMap) {
                if (socketMap[key] === socket.id) {
                    delete socketMap[key];
                }
            }
        });
    });

    connectRabbitMQ();
}

module.exports = { initializeSocket };
