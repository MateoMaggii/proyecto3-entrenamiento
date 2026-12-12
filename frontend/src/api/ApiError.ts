export class ApiError extends Error {
    status: number;
    tipo: string; // viene de data.error
    esDominio: boolean;

    constructor(status: number, tipo: string, message: string, esDominio: boolean = false) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.tipo = tipo;
    this.esDominio = esDominio;
  }

}