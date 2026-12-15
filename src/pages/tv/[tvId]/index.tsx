import TvDetails from '@app/components/TvDetails';
import { useLoaderData, useParams } from '@tanstack/react-router';

const TvPage = () => {
  const { tvId } = useParams({ from: '/tv/$tvId' });
  const tv = useLoaderData({ from: '/tv/$tvId' });

  return <TvDetails key={tvId} tv={tv} />;
};

export default TvPage;
