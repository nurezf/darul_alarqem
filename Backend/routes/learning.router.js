import express from "express";
import { LearningError } from "../services/learning.service.js";

export function learningRouter(service, authenticate) {
  const router = express.Router();
  router.use(authenticate);
  const handle = (action) => async (req, res, next) => {
    try {
      res.json(await action(req));
    } catch (error) {
      if (error instanceof LearningError) return res.status(error.status).json({ message: error.message });
      next(error);
    }
  };
  router.get("/overview", handle((req) => service.overview(req.user.id)));
  router.post("/enroll", handle((req) => service.enroll(req.user.id, req.body.courseId)));
  router.post("/heartbeat", handle((req) => service.heartbeat(req.user.id, req.body)));
  return router;
}
