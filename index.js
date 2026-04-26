const http = require('http')
const games = require('./data/games.json')

const PORT = 3000

const server = http.createServer((req, res) => {
    if (req.url === '/api/game' && req.method === 'GET') {
        res.writeHead(200, { 'Content-type': 'application/json' })
        res.end(JSON.stringify(games))
    }
    else if (req.url.startsWith('/api/game/') && req.method === 'GET') {
        const gameId = req.url.split('/')[3];
        const game = games.find(g => g.id === parseInt(gameId));
        if (game) {
            res.writeHead(200, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify(game))
        } else {

            res.writeHead(404, { 'content-Type': 'text/plain' })
            res.end('Game not found')
        }

    } else {

        res.writeHead(404, { 'Content-type': 'text/plain' })
        res.end('Page not found')
    }
})

server.listen(PORT, () => {
    console.log(`server is running at port: ${PORT}`);
})
