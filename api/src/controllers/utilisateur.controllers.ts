import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { ACCESS_TOKEN_SECRET } from "../config";
import db from "../models";
import { UtilisateurInstance } from "../models/utilisateurs.model";

export interface UserTokenPayload {
  id: string;
  name: string;
  email?: string | null;
}

export function generateAccessToken(user: UserTokenPayload): string {
  return jwt.sign(user, ACCESS_TOKEN_SECRET, { expiresIn: "1800s" });
}

function sanitizeUser(user: UtilisateurInstance) {
  return {
    id: user.id,
    nom: user.nom,
    prenom: user.prenom ?? null,
    login: user.login,
    email: user.email ?? null
  };
}

function attachTokenAndRespond(
  res: Response,
  userInstance: UtilisateurInstance,
  statusCode = 200
): void {
  const payload: UserTokenPayload = {
    id: userInstance.id,
    name: userInstance.nom,
    email: userInstance.email ?? null
  };
  const accessToken = generateAccessToken(payload);
  res.setHeader("Authorization", `Bearer ${accessToken}`);
  res.status(statusCode).json(sanitizeUser(userInstance));
}

const Utilisateurs = db.utilisateurs;

export const login = async (req: Request, res: Response): Promise<void> => {
  const loginInput = typeof req.body?.login === "string" ? req.body.login.trim() : "";
  const passwordInput = typeof req.body?.password === "string" ? req.body.password : "";

  const loginPattern = /^[A-Za-z0-9_.-]{1,50}$/;
  if (!loginPattern.test(loginInput) || passwordInput.length === 0) {
    res.status(400).json({ message: "Login ou mot de passe invalide." });
    return;
  }

  try {
    const data = await Utilisateurs.findOne({ where: { login: loginInput } });
    if (!data || !data.pass) {
      res.status(401).json({ message: "Identifiants incorrects." });
      return;
    }

    const isPasswordValid = await bcrypt.compare(passwordInput, data.pass);
    if (!isPasswordValid) {
      res.status(401).json({ message: "Identifiants incorrects." });
      return;
    }

    attachTokenAndRespond(res, data, 200);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    res.status(500).json({
      message: "Erreur lors de l'authentification : " + message
    });
  }
};

export const register = async (req: Request, res: Response): Promise<void> => {
  const loginInput = typeof req.body?.login === "string" ? req.body.login.trim() : "";
  const passwordInput = typeof req.body?.password === "string" ? req.body.password : "";
  const nomInput = typeof req.body?.nom === "string" ? req.body.nom.trim() : "";
  const prenomInput = typeof req.body?.prenom === "string" ? req.body.prenom.trim() : null;
  const emailInput = typeof req.body?.email === "string" ? req.body.email.trim() : null;

  const loginPattern = /^[A-Za-z0-9_.-]{3,50}$/;
  if (!loginPattern.test(loginInput) || passwordInput.length < 4 || nomInput.length === 0) {
    res.status(400).json({
      message: "Champs invalides (login >= 3 caractères alphanumériques, mot de passe >= 4 caractères, nom requis)."
    });
    return;
  }

  try {
    const existing = await Utilisateurs.findOne({ where: { login: loginInput } });
    if (existing) {
      res.status(409).json({ message: "Ce login est déjà utilisé." });
      return;
    }

    const hashedPassword = await bcrypt.hash(passwordInput, 10);
    const created = await Utilisateurs.create({
      id: crypto.randomUUID(),
      nom: nomInput,
      prenom: prenomInput || null,
      login: loginInput,
      pass: hashedPassword,
      email: emailInput || null
    });

    attachTokenAndRespond(res, created, 201);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    res.status(500).json({
      message: "Erreur lors de l'inscription : " + message
    });
  }
};

export default { login, register, generateAccessToken };
