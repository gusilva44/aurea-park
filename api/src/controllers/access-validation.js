import { accessValidationService } from "../services/access-validation.js";
import { asyncHandler } from "../utils/errors.js";

export const validateAccess = asyncHandler(async (req, res) => {
  res.json(await accessValidationService.validate(req.user.sub, req.body.code));
});
