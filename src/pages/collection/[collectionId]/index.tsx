import CollectionDetails from '@app/components/CollectionDetails';
import { useRouter } from '@app/hooks/useAppRouter';

const CollectionPage = () => {
  const router = useRouter();
  return <CollectionDetails key={String(router.query.collectionId ?? '')} />;
};

export default CollectionPage;
