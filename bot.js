//----------------------------//
//--Importación de librerías--//
//----------------------------//

//Para "simular" whatsapp web, Client es el bot ("usuario de WhatsApp"), LocalAuth guarda la sesión (para no escanear qr denuevo)
const { Client, LocalAuth } = require('whatsapp-web.js');

//Para mostrar el QR en consula  
const qrcode = require('qrcode-terminal');

//Es un servidor web (previamente instalado)
const express = require('express');


//Creación del servidor
const app = express();
app.use(express.json()); //Cuando llega información la interpreta como JSON

// 🔐 Creación del cliente de Whats App
const client = new Client({
    authStrategy: new LocalAuth() //Guarda las credenciales en la pc
});


//-------------------//
//--Conexión con QR--//
//-------------------//

//Evento del QR
client.on('qr', qr => {
    console.log('Escanea este QR:');
    qrcode.generate(qr, { small: true }); //Genera un QR y lo imprime en consola
});

//Evento de conexión
client.on('ready', () => {
    console.log('Bot conectado ✅');
});


//--------------------------------------//
//--📩 Endpoint para recibir mensajes--//
//--------------------------------------//
 
app.post('/enviar', async (req, res) => {
    
    //Obtener datos del request
    const { mensaje, destinos } = req.body;

    //Validación, que exista mensaje, destinos y que destinos sea una lista
    if (!mensaje || !destinos || !Array.isArray(destinos)) {
        //Si algo falla manda error 400
        return res.status(400).send('Datos inválidos');
    }

    try {
        //Envío de mensjaes
        for (let destino of destinos) {
            //await espera a que se envíe una antes del siguiente
            await client.sendMessage(destino, mensaje);
        }
        //Respuesta al cliente (apps Script)
        res.send('Mensajes enviados');

    //Manejo de errores si algo sale mal imprime en consola y por HTTP
    } catch (error) {
        console.log(error);
        res.status(500).send('Error al enviar');
    }
});


//--------------------------//
//--🚀 Inicio de servidor--//
//-------------------------//
app.listen(3000, () => {
    console.log('Servidor corriendo en puerto 3000');
});


//--------------------------//
//--Inicialización del bot--//
//--------------------------//
client.initialize();