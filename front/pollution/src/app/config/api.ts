import { environment } from '../../environments/environment';

/**
 * Retourne l'URL de base de l'API configurée pour l'environnement actif.
 */
export function getApiUrl(): string {
  return environment.apiUrl.replace(/\/+$/, '');
}
