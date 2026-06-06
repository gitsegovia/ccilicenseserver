const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 4100;

// --- Base de Datos de Licencias Simulada ---
// Aquí mapeamos una clave de licencia a su hash de fingerprint esperado.
// Para tus pruebas, el hash debe coincidir con el que genera tu `docker-entrypoint.sh`
// usando los archivos `dev-machine-id.txt` y `dev-mac-address.txt`.

// El hash pre-calculado para:
// 'devenv1234567890devenv1234567890' + '00:de:ad:be:ef:00'
const DEV_FINGERPRINT_HASH = 'ead4940f77dacd63b34342249f66ed228c7f4692d84ea455548bc9692de88281';

const licensesDB = {
  // Una licencia válida para tu entorno de desarrollo
  'DEV-LICENSE-KEY-12345': {
    customer: 'Desarrollo Local',
    fingerprintHash: DEV_FINGERPRINT_HASH,
  },
  // Una licencia que existe pero tiene un fingerprint incorrecto (para probar fallos)
  'PROD-LICENSE-WRONG-MACHINE': {
    customer: 'Cliente Producción',
    fingerprintHash: 'some_other_hash_that_will_not_match',
  },
};

console.log('Base de datos de licencias cargada:', licensesDB);

// --- Middlewares ---
app.use(cors()); // Permite peticiones desde otros orígenes (tu API)
app.use(express.json()); // Permite parsear el body de las peticiones POST como JSON

// --- Rutas ---
app.post('/validate', (req, res) => {
  const { licenseKey } = req.body;
  console.log(`\nRecibida petición de validación para la clave: ${licenseKey}`);

  if (!licenseKey) {
    return res.status(400).json({ error: 'licenseKey es requerida.' });
  }

  const licenseData = licensesDB[licenseKey];

  if (licenseData) {
    console.log(`Clave encontrada. Devolviendo hash: ${licenseData.fingerprintHash}`);
    // Si la clave existe, devolvemos el hash asociado.
    return res.status(200).json({ fingerprintHash: licenseData.fingerprintHash });
  } else {
    console.log('Clave no encontrada en la base de datos.');
    // Si la clave no existe, devolvemos un error.
    return res.status(404).json({ error: 'La clave de licencia no es válida o no existe.' });
  }
});

app.listen(PORT, () => {
  console.log(`✅ Servidor de licencias simulado escuchando en http://localhost:${PORT}`);
});