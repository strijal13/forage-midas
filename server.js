import express from 'express';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// ---- Mock Data ----
const trains = [
  {
    id: '12345',
    name: 'Shatabdi Express',
    source: 'New Delhi',
    destination: 'Bhopal',
    departure: '06:00',
    arrival: '12:30',
    duration: '6h 30m',
    status: 'On Time',
    platform: 3
  },
  {
    id: '12951',
    name: 'Mumbai Rajdhani',
    source: 'New Delhi',
    destination: 'Mumbai',
    departure: '16:25',
    arrival: '08:15',
    duration: '15h 50m',
    status: 'Delayed by 15m',
    platform: 6
  },
  {
    id: '12002',
    name: 'New Delhi Bhopal Shatabdi',
    source: 'Bhopal',
    destination: 'New Delhi',
    departure: '17:45',
    arrival: '23:55',
    duration: '6h 10m',
    status: 'On Time',
    platform: 2
  },
  {
    id: '12023',
    name: 'Patna Janshatabdi',
    source: 'Patna',
    destination: 'Howrah',
    departure: '05:30',
    arrival: '13:30',
    duration: '8h 00m',
    status: 'On Time',
    platform: 1
  },
  {
    id: '12615',
    name: 'Grand Trunk Express',
    source: 'New Delhi',
    destination: 'Chennai',
    departure: '18:40',
    arrival: '07:10 +2d',
    duration: '36h 30m',
    status: 'On Time',
    platform: 7
  }
];

const stations = [
  { code: 'NDLS', name: 'New Delhi', city: 'Delhi' },
  { code: 'BPL', name: 'Bhopal Junction', city: 'Bhopal' },
  { code: 'MMCT', name: 'Mumbai Central', city: 'Mumbai' },
  { code: 'HWH', name: 'Howrah Junction', city: 'Kolkata' },
  { code: 'MAS', name: 'Chennai Central', city: 'Chennai' },
  { code: 'PNBE', name: 'Patna Junction', city: 'Patna' }
];

function buildOk(data, extra = {}) {
  return { success: true, data, ...extra };
}

function buildError(message, code = 400) {
  return { success: false, message, code };
}

// ---- Routes ----
app.get('/trains/search', (req, res) => {
  const { from, to } = req.query;
  if (!from || !to) {
    return res.status(400).json(buildError('Missing from or to query params'));
  }

  const lowerFrom = String(from).toLowerCase();
  const lowerTo = String(to).toLowerCase();

  const results = trains.filter(t =>
    t.source.toLowerCase().includes(lowerFrom) &&
    t.destination.toLowerCase().includes(lowerTo)
  );

  res.json(buildOk(results, { count: results.length }));
});

app.get('/trains/:id', (req, res) => {
  const train = trains.find(t => t.id === req.params.id);
  if (!train) {
    return res.status(404).json(buildError('Train not found', 404));
  }
  res.json(buildOk(train));
});

app.get('/trains/:id/status', (req, res) => {
  const train = trains.find(t => t.id === req.params.id);
  if (!train) {
    return res.status(404).json(buildError('Train not found', 404));
  }
  const status = {
    trainId: train.id,
    trainName: train.name,
    status: train.status,
    platform: train.platform,
    departure: train.departure,
    arrival: train.arrival,
    lastUpdated: new Date().toISOString()
  };
  res.json(buildOk(status));
});

app.get('/trains/:id/availability', (req, res) => {
  const train = trains.find(t => t.id === req.params.id);
  if (!train) {
    return res.status(404).json(buildError('Train not found', 404));
  }
  const date = req.query.date || new Date().toISOString().slice(0, 10);
  const availability = {
    'AC First Class (1A)': { available: 2, waitingList: 0, status: 'Available' },
    'AC 2 Tier (2A)': { available: 12, waitingList: 0, status: 'Available' },
    'AC 3 Tier (3A)': { available: 0, waitingList: 15, status: 'WL15' },
    'Sleeper (SL)': { available: 25, waitingList: 0, status: 'Available' },
    'Chair Car (CC)': { available: 8, waitingList: 0, status: 'Available' }
  };
  res.json(buildOk({ trainId: train.id, trainName: train.name, date, availability }));
});

app.get('/stations', (req, res) => {
  res.json(buildOk(stations, { count: stations.length }));
});

// Health endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Server running on http://localhost:${PORT}`);
});

