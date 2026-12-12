export interface Todo {
  userId: number;
  id: number;
  title: string;
  completed: boolean;
}

const BASE_URL = 'https://jsonplaceholder.typicode.com';

export const getTodos = async () => {
  const response = fetch(`${BASE_URL}/todos`);
  return (await response).json();
};
