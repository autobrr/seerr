import TvDetails from '@app/components/TvDetails';
import { useRouter } from '@app/hooks/useAppRouter';

const TvPage = () => {
  const router = useRouter();
  return <TvDetails key={String(router.query.tvId ?? '')} />;
};

export default TvPage;
