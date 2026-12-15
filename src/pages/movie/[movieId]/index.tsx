import MovieDetails from '@app/components/MovieDetails';
import { useLoaderData, useParams } from '@tanstack/react-router';

const MoviePage = () => {
  const { movieId } = useParams({ from: '/movie/$movieId' });
  const movie = useLoaderData({ from: '/movie/$movieId' });

  return <MovieDetails key={movieId} movie={movie} />;
};

export default MoviePage;
