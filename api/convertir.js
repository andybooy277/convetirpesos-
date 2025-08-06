import axios from 'axios';
import * as cheerio from 'cheerio';

export default async function handler(req, res) {
  const { usd } = req.query;
  const monto = parseFloat(usd);

  if (isNaN(monto) || monto <= 0) {
    return res.status(200).send('Uso correcto: !convertirsubs [cantidad]');
  }

  try {
    const response = await axios.get('https://dolarhoy.com/');
    const $ = cheerio.load(response.data);

    const blue = $('a[href="/cotizaciondolarblue"] .val').first().text().replace('$', '').replace(',', '.').trim();
    const cotizacion = parseFloat(blue);

    if (isNaN(cotizacion)) {
      return res.status(200).send('No se pudo obtener la cotización del dólar blue');
    }

    const pesos = (monto * cotizacion).toLocaleString('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });

    res.status(200).send(`${monto} USD = ${pesos} (blue: $${cotizacion})`);
  } catch (error) {
    res.status(200).send('Error al obtener cotización. Intentá más tarde.');
  }
}
