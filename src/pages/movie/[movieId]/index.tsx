import MovieDetails from '@app/components/MovieDetails';
import { useRouter } from '@app/hooks/useAppRouter';

const MoviePage = () => {
  const router = useRouter();
  return <MovieDetails key={String(router.query.movieId ?? '')} />;
};

export default MoviePage;
