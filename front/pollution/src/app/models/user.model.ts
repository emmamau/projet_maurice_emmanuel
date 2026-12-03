export interface User {
  id: string;
  nom: string;
  prenom?: string | null;
  login: string;
  email?: string | null;
}

export interface RegisterPayload {
  login: string;
  password: string;
  nom: string;
  prenom?: string;
  email?: string;
}
