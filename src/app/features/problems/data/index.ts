import { Problem } from '../models/problem';
import { accordion } from './accordion';
import { autocomplete } from './autocomplete';
import { modal } from './modal';
import { starRating } from './star-rating';
import { tabs } from './tabs';
import { todoList } from './todo-list';

export const PROBLEMS: readonly Problem[] = [
  starRating,
  accordion,
  tabs,
  modal,
  todoList,
  autocomplete,
];
