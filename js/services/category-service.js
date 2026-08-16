import { CategoryRepository } from "../repositories/category-repository.js";

export const CategoryService = {
  listCategories() {
    return CategoryRepository.findAll();
  },
};
