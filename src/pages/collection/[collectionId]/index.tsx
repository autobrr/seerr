import CollectionDetails from '@app/components/CollectionDetails';
import { useLoaderData, useParams } from '@tanstack/react-router';

const CollectionPage = () => {
  const { collectionId } = useParams({ from: '/collection/$collectionId' });
  const collection = useLoaderData({ from: '/collection/$collectionId' });

  return <CollectionDetails key={collectionId} collection={collection} />;
};

export default CollectionPage;
