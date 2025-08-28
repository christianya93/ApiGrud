const express = require('express')
const sql = require('mssql')
const cors = require('cors')
const app = express()

app.use(express.json())
app.use(cors())

// Configuración de conexión para SQL Server
const config = {
    user: 'sa',
    password: 'Dimrxn1913',
    server: 'localhost',
    database: 'articulosdb',
    port: 1433,
    options: {
        encrypt: false,
        trustServerCertificate: true,
        enableArithAbort: true,
    }
}

// Ruta de inicio
app.get('/', (req, res) => {
    res.send('Ruta INICIO')
})

// Mostrar todos los artículos
app.get('/api/articulos', async (req, res) => {
    try {
        let pool = await sql.connect(config)
        let result = await pool.request().query('SELECT * FROM articulos')
        res.send(result.recordset)
    } catch (error) {
        res.status(500).send(error)
    }
})

// Mostrar un SOLO artículo
app.get('/api/articulos/:id', async (req, res) => {
    try {
        let pool = await sql.connect(config)
        let result = await pool.request()
            .input('id', sql.Int, req.params.id)
            .query('SELECT * FROM articulos WHERE id = @id')
        res.send(result.recordset)
    } catch (error) {
        res.status(500).send(error)
    }
})

// Crear un artículo
app.post('/api/articulos', async (req, res) => {
    console.log(req.body)
    try {
        let { descripcion, precio, stock } = req.body
        console.log('descripcion:', descripcion, 'precio:', precio, 'stock:', stock)
        let pool = await sql.connect(config)
        let result = await pool.request()
            .input('descripcion', sql.VarChar, descripcion)
            .input('precio', sql.Decimal(10,2), precio)
            .input('stock', sql.Int, stock)
            .query('INSERT INTO articulos (descripcion, precio, stock) OUTPUT INSERTED.id VALUES (@descripcion, @precio, @stock)')
        res.send({ id: result.recordset[0].id, descripcion, precio, stock })
    } catch (error) {
        res.status(500).send(error)
    }
})

// Editar artículo
app.put('/api/articulos/:id', async (req, res) => {
    try {
        let { descripcion, precio, stock } = req.body
        let id = req.params.id
        let pool = await sql.connect(config)
        let result = await pool.request()
            .input('id', sql.Int, id)
            .input('descripcion', sql.VarChar, descripcion)
            .input('precio', sql.Decimal(18,2), precio)
            .input('stock', sql.Int, stock)
            .query('UPDATE articulos SET descripcion = @descripcion, precio = @precio, stock = @stock WHERE id = @id')
        res.send(result)
    } catch (error) {
        res.status(500).send(error)
    }
})

// Eliminar artículo
app.delete('/api/articulos/:id', async (req, res) => {
    try {
        let id = req.params.id
        let pool = await sql.connect(config)
        let result = await pool.request()
            .input('id', sql.Int, id)
            .query('DELETE FROM articulos WHERE id = @id')
        res.send(result)    
    } catch (error) {
        res.status(500).send(error)
    }
})

const puerto = process.env.PUERTO || 3000
app.listen(puerto, function () {
    console.log("Servidor Ok en puerto:" + puerto)
})