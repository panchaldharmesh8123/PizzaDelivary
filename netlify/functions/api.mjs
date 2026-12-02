import serverless from 'serverless-http';
import { connectLambda } from '@netlify/blobs';
import app, { ensureDBReady } from '../../backend/app.js';

const handlerFn = serverless(app);

export const handler = async (event, context) => {
  try {
    if (event && event.blobs) {
      connectLambda(event);
    }
  } catch (err) {
    console.warn('Blobs context init skipped:', err.message);
  }

  await ensureDBReady();
  return handlerFn(event, context);
};
