import { Application, Router } from "express";
import utilisateurController from "../controllers/utilisateur.controllers";

export default (app: Application): void => {
  const router = Router();

  // login utilisateur
  router.post("/login", utilisateurController.login);

  // inscription utilisateur
  router.post("/register", utilisateurController.register);

  app.use("/api/utilisateur", router);
};
