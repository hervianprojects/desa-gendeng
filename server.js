const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(__dirname));

let players = {};

io.on("connection", (socket) => {

    console.log("Pemain masuk:", socket.id);

    socket.on("joinGame", (name) => {

        players[socket.id] = {
            id: socket.id,
            name: name,
            x: 1300,
            y: 1100
        };

        socket.emit("currentPlayers", players);

        socket.broadcast.emit("playerJoined", players[socket.id]);

        console.log(name, "bergabung ke desa!");

    });

    socket.on("move", (data) => {

        if (!players[socket.id]) return;

        players[socket.id].x = data.x;
        players[socket.id].y = data.y;

        socket.broadcast.emit("playerMoved", {
            id: socket.id,
            x: data.x,
            y: data.y
        });

    });

    socket.on("chat", (message) => {

        if (!players[socket.id]) return;

        io.emit("chatMessage", {
            name: players[socket.id].name,
            message: message
        });

    });

    socket.on("disconnect", () => {

        if (players[socket.id]) {

            console.log(players[socket.id].name, "keluar desa");

            delete players[socket.id];

            io.emit("playerLeft", socket.id);

        }

    });

});

server.listen(3000, () => {

    console.log("DESA GAK WARAS ONLINE!");
    console.log("Buka http://localhost:3000");

});