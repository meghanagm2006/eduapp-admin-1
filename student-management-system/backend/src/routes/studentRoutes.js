const express = require('express');
const {
  getStudents,
  getStudent,
  createStudent,
  replaceStudent,
  patchStudent,
  deleteStudent,
  getStats,
} = require('../controllers/studentController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  idParam,
  createRules,
  replaceRules,
  patchRules,
  listQueryRules,
} = require('../validators/studentValidators');

const router = express.Router();

// Every student route requires a valid JWT
router.use(protect);

router.get('/stats', getStats); // must be declared before "/:id"

router
  .route('/')
  .get(validate(listQueryRules), getStudents)
  .post(validate(createRules), createStudent);

router
  .route('/:id')
  .get(validate(idParam), getStudent)
  .put(validate([...idParam, ...replaceRules]), replaceStudent)
  .patch(validate([...idParam, ...patchRules]), patchStudent)
  .delete(authorize('admin'), validate(idParam), deleteStudent);

module.exports = router;
