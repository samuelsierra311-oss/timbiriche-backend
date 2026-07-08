const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Base de datos temporal en memoria (Se puede expandir a un archivo JSON o MongoDB luego)
let jugadoresDB = {
    "ID-999999": { id: "ID-999999", nickname: "ProPlayer_VZLA", nivel: 45, status: "offline" },
    "ID-123456": { id: "ID-123456", nickname: "GamerGabo", nivel: 12, status: "offline" },
    "ID-777777": { id: "ID-777777", nickname: "Paillo_Player", nivel: 88, status: "offline" }
};

// 1. Registrar o actualizar estado a "online" al abrir el juego
app.post('/api/connect', (req, requireRes) => {
    const { id, nickname, nivel } = req.body;
    if (!id) return requireRes.status(400).json({ error: "Falta el ID del jugador" });

    // Si no existe, lo creamos, si existe, lo actualizamos
    if (!jugadoresDB[id]) {
        jugadoresDB[id] = { id, nickname, nivel: nivel || 1, status: "online" };
    } else {
        jugadoresDB[id].nickname = nickname;
        jugadoresDB[id].nivel = nivel;
        jugadoresDB[id].status = "online";
    }
    
    console.log(`🟢 Jugador conectado: ${nickname} (${id})`);
    requireRes.json({ success: true, jugador: jugadoresDB[id] });
});

// 2. Cambiar estado a "offline" al cerrar el juego
app.post('/api/disconnect', (req, requireRes) => {
    const { id } = req.body;
    if (id && jugadoresDB[id]) {
        jugadoresDB[id].status = "offline";
        console.log(`🔴 Jugador desconectado: ${jugadoresDB[id].nickname}`);
    }
    requireRes.json({ success: true });
});

// 3. Buscar un jugador por su Nickname o ID
app.get('/api/search', (req, requireRes) => {
    const query = req.query.query ? req.query.query.toLowerCase().strip() : "";
    
    // Buscar en nuestra base de datos
    const encontrado = Object.values(jugadoresDB).find(j => 
        j.id.toLowerCase() === query || j.nickname.toLowerCase() === query
    );

    if (encontrado) {
        requireRes.json({ encontrado: true, jugador: encontrado });
    } else {
        requireRes.json({ encontrado: false });
    }
});

app.listen(PORT, () => {
    console.log(`Servidor de Timbiriche corriendo en el puerto ${PORT}`);
});