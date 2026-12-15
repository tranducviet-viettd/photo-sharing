const net = require('node:net');

// Dia chi MongoDB Atlas lay tu log ket noi truoc do
const HOST = 'ac-uukyvmg-shard-00-00.v7sff21.mongodb.net';
const PORT = 27017;

console.log('==================================');
console.log('TEST MONGODB TCP CONNECTION');
console.log('==================================');

console.log('Host:', HOST);
console.log('Port:', PORT);
console.log('Testing connection...\n');

let socket;

try {
  socket = net.createConnection({
    host: HOST,
    port: PORT,
    timeout: 8000,
  });

  socket.on('connect', () => {
    console.log('SUCCESS: TCP connection established!');
    socket.destroy();
  });

  socket.on('error', (error) => {
    console.error('FAILED: Cannot connect to MongoDB');
    console.error('Error:', error.message);
    socket.destroy();
    process.exitCode = 1;
  });

  socket.on('timeout', () => {
    console.error('FAILED: Connection timeout');
    socket.destroy();
    process.exitCode = 1;
  });
} catch (error) {
  console.error('FAILED:', error.message);
  process.exitCode = 1;
}
