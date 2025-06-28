/**
 * @file index.js
 * @description This is the main entry point for the midterm application.
 * It sets up an Express server to serve static files and provides API endpoints
 * to query gender violence data from a MySQL database.
 */

// Import necessary modules
const express = require('express');
const mysql = require('mysql2');

// Initialize Express application
const app = express();

// Serve static files from the 'public' directory.
// This allows the browser to access index.html, CSS, client-side JavaScript, and the chart.js library.
app.use(express.static(__dirname + '/public'));

const port = 3000;

// Configure MySQL database connection pool
// The credentials are for a read-only user as defined in create_reader_user.sql
const db = mysql.createPool({
  host: 'localhost',
  user: 'read_only_user',
  password: 'QueryP@ssw0rd456!',
  database: 'violencia_genero_db',
  waitForConnections: true, // Ensures the pool waits for connections if none are available
  connectionLimit: 10,      // Maximum number of connections to create at once
  queueLimit: 0             // No limit on the number of requests in the queue
});

/**
 * @route GET /
 * @description Serves the main HTML page (index.html) for the web application.
 * This is the entry point for the user's browser.
 */
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/public/index.html');
});

/**
 * @route GET /incidents/distribution/annual
 * @description Retrieves the annual distribution of gender violence incidents
 * based on the 'Fecha_Hecho' (Date of Incident).
 */
app.get('/incidents/distribution/annual', (req, res) => {
  const sql = `
    SELECT YEAR(Fecha_Hecho) as year, COUNT(*) as count
    FROM Casos_Violencia
    GROUP BY YEAR(Fecha_Hecho)
    ORDER BY YEAR(Fecha_Hecho);
  `;
  db.query(sql, (err, results) => {
    if (err) {
      console.error('Error fetching annual incident distribution:', err);
      res.status(500).send(err);
    } else {
      res.json(results);
    }
  });
});

/**
 * @route GET /incidents/distribution/monthly
 * @description Retrieves the monthly distribution of gender violence incidents
 * based on the 'Fecha_Hecho' (Date of Incident).
 */
app.get('/incidents/distribution/monthly', (req, res) => {
  const sql = `
    SELECT YEAR(Fecha_Hecho) as year, MONTH(Fecha_Hecho) as month, COUNT(*) as count
    FROM Casos_Violencia
    GROUP BY YEAR(Fecha_Hecho), MONTH(Fecha_Hecho)
    ORDER BY YEAR(Fecha_Hecho), MONTH(Fecha_Hecho);
  `;
  db.query(sql, (err, results) => {
    if (err) {
      console.error('Error fetching monthly incident distribution:', err);
      res.status(500).send(err);
    } else {
      res.json(results);
    }
  });
});

/**
 * @route GET /incidents/distribution/daily
 * @description Retrieves the daily distribution (day of the week) of gender violence incidents
 * based on the 'Fecha_Hecho' (Date of Incident).
 */
app.get('/incidents/distribution/daily', (req, res) => {
  const sql = `
    SELECT DAYNAME(Fecha_Hecho) as day, COUNT(*) as count
    FROM Casos_Violencia
    GROUP BY DAYNAME(Fecha_Hecho)
    ORDER BY FIELD(day, 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday');
  `;
  db.query(sql, (err, results) => {
    if (err) {
      console.error('Error fetching daily incident distribution:', err);
      res.status(500).send(err);
    } else {
      res.json(results);
    }
  });
});

/**
 * @route GET /victims/distribution/age
 * @description Retrieves the distribution of victims by age.
 */
app.get('/victims/distribution/age', (req, res) => {
  const sql = `
    SELECT Edad_Victima as age, COUNT(*) as count
    FROM Casos_Violencia
    GROUP BY Edad_Victima
    ORDER BY Edad_Victima;
  `;
  db.query(sql, (err, results) => {
    if (err) {
      console.error('Error fetching victim age distribution:', err);
      res.status(500).send(err);
    } else {
      res.json(results);
    }
  });
});

/**
 * @route GET /victims/distribution/sex
 * @description Retrieves the distribution of victims by sex.
 */
app.get('/victims/distribution/sex', (req, res) => {
  const sql = `
    SELECT s.Sexo, COUNT(*) as count
    FROM Casos_Violencia cv
    JOIN Sexos s ON cv.ID_Sexo_Victima = s.ID_Sexo
    GROUP BY s.Sexo
    ORDER BY s.Sexo;
  `;
  db.query(sql, (err, results) => {
    if (err) {
      console.error('Error fetching victim sex distribution:', err);
      res.status(500).send(err);
    } else {
      res.json(results);
    }
  });
});

/**
 * @route GET /victims/distribution/gender-identity
 * @description Retrieves the distribution of victims by gender identity.
 */
app.get('/victims/distribution/gender-identity', (req, res) => {
  const sql = `
    SELECT ig.Identidad, COUNT(*) as count
    FROM Casos_Violencia cv
    JOIN Identidades_Genero ig ON cv.ID_Identidad_Genero_Victima = ig.ID_Identidad_Genero
    GROUP BY ig.Identidad
    ORDER BY ig.Identidad;
  `;
  db.query(sql, (err, results) => {
    if (err) {
      console.error('Error fetching victim gender identity distribution:', err);
      res.status(500).send(err);
    } else {
      res.json(results);
    }
  });
});

/**
 * @route GET /victims/correlation/socioeconomic-stratum
 * @description Retrieves the correlation of victim's socioeconomic stratum
 * with the frequency of reported violence.
 */
app.get('/victims/correlation/socioeconomic-stratum', (req, res) => {
  const sql = `
    SELECT Estrato_Socioeconomico_Victima as stratum, COUNT(*) as count
    FROM Casos_Violencia
    GROUP BY Estrato_Socioeconomico_Victima
    ORDER BY Estrato_Socioeconomico_Victima;
  `;
  db.query(sql, (err, results) => {
    if (err) {
      console.error('Error fetching socioeconomic stratum correlation:', err);
      res.status(500).send(err);
    } else {
      res.json(results);
    }
  });
});

/**
 * @route GET /victims/correlation/sexual-orientation
 * @description Retrieves the correlation of victim's sexual orientation
 * with the frequency of reported violence.
 */
app.get('/victims/correlation/sexual-orientation', (req, res) => {
  const sql = `
    SELECT os.Orientacion, COUNT(*) as count
    FROM Casos_Violencia cv
    JOIN Orientaciones_Sexuales os ON cv.ID_Orientacion_Sexual_Victima = os.ID_Orientacion_Sexual
    GROUP BY os.Orientacion
    ORDER BY os.Orientacion;
  `;
  db.query(sql, (err, results) => {
    if (err) {
      console.error('Error fetching sexual orientation correlation:', err);
      res.status(500).send(err);
    } else {
      res.json(results);
    }
  });
});

/**
 * @route GET /aggressors/relationship
 * @description Retrieves the most common relationships between victims and aggressors.
 */
app.get('/aggressors/relationship', (req, res) => {
  const sql = `
    SELECT r.Relacion, COUNT(*) as count
    FROM Casos_Violencia cv
    LEFT JOIN Relaciones_Familiares r ON cv.ID_Relacion_Familiar_Agresor = r.ID_Relacion_Familiar
    GROUP BY r.Relacion
    ORDER BY count DESC;
  `;
  db.query(sql, (err, results) => {
    if (err) {
      console.error('Error fetching aggressor relationship:', err);
      res.status(500).send(err);
    } else {
      res.json(results);
    }
  });
});

/**
 * @route GET /aggressors/cohabitation
 * @description Retrieves the percentage of incidents where the aggressor lives with the victim.
 */
app.get('/aggressors/cohabitation', (req, res) => {
  const sql = `
    SELECT Convive_Con_Agresor, COUNT(*) as count
    FROM Casos_Violencia
    GROUP BY Convive_Con_Agresor;
  `;
  db.query(sql, (err, results) => {
    if (err) {
      console.error('Error fetching aggressor cohabitation:', err);
      res.status(500).send(err);
    } else {
      res.json(results);
    }
  });
});

/**
 * @route GET /context/neighborhood
 * @description Retrieves incidents by victim's neighborhood.
 */
app.get('/context/neighborhood', (req, res) => {
  const sql = `
    SELECT b.Nombre_Barrio, COUNT(*) as count
    FROM Casos_Violencia cv
    JOIN Barrios b ON cv.ID_Barrio_Victima = b.ID_Barrio
    GROUP BY b.Nombre_Barrio
    ORDER BY count DESC;
  `;
  db.query(sql, (err, results) => {
    if (err) {
      console.error('Error fetching incidents by neighborhood:', err);
      res.status(500).send(err);
    } else {
      res.json(results);
    }
  });
});

/**
 * @route GET /context/residence-area
 * @description Retrieves incidents by victim's area of residence.
 */
app.get('/context/residence-area', (req, res) => {
  const sql = `
    SELECT b.Area_Residencia, COUNT(*) as count
    FROM Casos_Violencia cv
    JOIN Barrios b ON cv.ID_Barrio_Victima = b.ID_Barrio
    GROUP BY b.Area_Residencia
    ORDER BY count DESC;
  `;
  db.query(sql, (err, results) => {
    if (err) {
      console.error('Error fetching incidents by residence area:', err);
      res.status(500).send(err);
    } else {
      res.json(results);
    }
  });
});

/**
 * @route GET /context/scope
 * @description Retrieves incidents by scope or place.
 */
app.get('/context/scope', (req, res) => {
  const sql = `
    SELECT a.Ambito, COUNT(*) as count
    FROM Casos_Violencia cv
    JOIN Ambitos a ON cv.ID_Ambito_Hecho = a.ID_Ambito
    GROUP BY a.Ambito
    ORDER BY count DESC;
  `;
  db.query(sql, (err, results) => {
    if (err) {
      console.error('Error fetching incidents by scope:', err);
      res.status(500).send(err);
    } else {
      res.json(results);
    }
  });
});

/**
 * @route GET /context/scenario
 * @description Retrieves incidents by scenario.
 */
app.get('/context/scenario', (req, res) => {
  const sql = `
    SELECT e.Escenario, COUNT(*) as count
    FROM Casos_Violencia cv
    JOIN Escenarios e ON cv.ID_Escenario_Hecho = e.ID_Escenario
    GROUP BY e.Escenario
    ORDER BY count DESC;
  `;
  db.query(sql, (err, results) => {
    if (err) {
      console.error('Error fetching incidents by scenario:', err);
      res.status(500).send(err);
    } else {
      res.json(results);
    }
  });
});

/**
 * @route GET /context/mechanism-of-aggression
 * @description Retrieves incidents by mechanism of aggression.
 */
app.get('/context/mechanism-of-aggression', (req, res) => {
  const sql = `
    SELECT ma.Mecanismo, COUNT(*) as count
    FROM Casos_Violencia cv
    JOIN Mecanismos_Agresion ma ON cv.ID_Mecanismo_Agresion = ma.ID_Mecanismo_Agresion
    GROUP BY ma.Mecanismo
    ORDER BY count DESC;
  `;
  db.query(sql, (err, results) => {
    if (err) {
      console.error('Error fetching incidents by mechanism of aggression:', err);
      res.status(500).send(err);
    } else {
      res.json(results);
    }
  });
});

/**
 * @route GET /context/alcohol-substance-presence
 * @description Retrieves incidents by presence of alcohol or other substances.
 */
app.get('/context/alcohol-substance-presence', (req, res) => {
  const sql = `
    SELECT Presencia_Alcohol_Otras_Sustancias, COUNT(*) as count
    FROM Casos_Violencia
    GROUP BY Presencia_Alcohol_Otras_Sustancias;
  `;
  db.query(sql, (err, results) => {
    if (err) {
      console.error('Error fetching incidents by alcohol/substance presence:', err);
      res.status(500).send(err);
    } else {
      res.json(results);
    }
  });
});

/**
 * @route GET /context/victim-substance-abuse
 * @description Retrieves incidents by victim's substance abuse.
 */
app.get('/context/victim-substance-abuse', (req, res) => {
  const sql = `
    SELECT Consumo_SPA_Victima, COUNT(*) as count
    FROM Casos_Violencia
    GROUP BY Consumo_SPA_Victima;
  `;
  db.query(sql, (err, results) => {
    if (err) {
      console.error('Error fetching incidents by victim substance abuse:', err);
      res.status(500).send(err);
    } else {
      res.json(results);
    }
  });
});

/**
 * @route GET /incidents/victim-history-of-violence
 * @description Retrieves incidents by victim's history of violence.
 */
app.get('/incidents/victim-history-of-violence', (req, res) => {
  const sql = `
    SELECT Antecedentes_Violencia, COUNT(*) as count
    FROM Casos_Violencia
    GROUP BY Antecedentes_Violencia;
  `;
  db.query(sql, (err, results) => {
    if (err) {
      console.error('Error fetching incidents by victim history of violence:', err);
      res.status(500).send(err);
    } else {
      res.json(results);
    }
  });
});

/**
 * @route GET /incidents/victim-household-headship
 * @description Retrieves incidents by victim's household headship.
 */
app.get('/incidents/victim-household-headship', (req, res) => {
  const sql = `
    SELECT Victima_Jefa_Hogar, COUNT(*) as count
    FROM Casos_Violencia
    GROUP BY Victima_Jefa_Hogar;
  `;
  db.query(sql, (err, results) => {
    if (err) {
      console.error('Error fetching incidents by victim household headship:', err);
      res.status(500).send(err);
    } else {
      res.json(results);
    }
  });
});

/**
 * @route GET /incidents/reporting/monthly
 * @description Retrieves the monthly distribution of reported incidents
 * based on the 'Fecha_Denuncia' (Date of Report).
 */
app.get('/incidents/reporting/monthly', (req, res) => {
  const sql = `
    SELECT YEAR(Fecha_Denuncia) as year, MONTH(Fecha_Denuncia) as month, COUNT(*) as count
    FROM Casos_Violencia
    GROUP BY YEAR(Fecha_Denuncia), MONTH(Fecha_Denuncia)
    ORDER BY YEAR(Fecha_Denuncia), MONTH(Fecha_Denuncia);
  `;
  db.query(sql, (err, results) => {
    if (err) {
      console.error('Error fetching monthly reporting distribution:', err);
      res.status(500).send(err);
    } else {
      res.json(results);
    }
  });
});

/**
 * @route GET /incidents/reporting/daily
 * @description Retrieves the daily distribution (day of the week) of reported incidents
 * based on the 'Fecha_Denuncia' (Date of Report).
 */
app.get('/incidents/reporting/daily', (req, res) => {
  const sql = `
    SELECT DAYNAME(Fecha_Denuncia) as day, COUNT(*) as count
    FROM Casos_Violencia
    GROUP BY DAYNAME(Fecha_Denuncia)
    ORDER BY FIELD(day, 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday');
  `;
  db.query(sql, (err, results) => {
    if (err) {
      console.error('Error fetching daily reporting distribution:', err);
      res.status(500).send(err);
    } else {
      res.json(results);
    }
  });
});

// Start the server and listen for incoming requests
app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});