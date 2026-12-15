import { getCollectionDetails } from '@server/lib/pageData';
import logger from '@server/logger';
import { Router } from 'express';

const collectionRoutes = Router();

collectionRoutes.get<{ id: string }>('/:id', async (req, res, next) => {
  try {
    const collection = await getCollectionDetails(Number(req.params.id), {
      user: req.user,
      language: (req.query.language as string) ?? req.locale,
    });

    return res.status(200).json(collection);
  } catch (e) {
    logger.debug('Something went wrong retrieving collection', {
      label: 'API',
      errorMessage: e.message,
      collectionId: req.params.id,
    });
    return next({
      status: 500,
      message: 'Unable to retrieve collection.',
    });
  }
});

export default collectionRoutes;
