import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { queries } from '@queries/index';

const useMeQuery = () => {
  const { data } = useQuery({
    ...queries.users.me,
    placeholderData: keepPreviousData,
  });

  return data;
};

export default useMeQuery;
