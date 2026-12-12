export class PaginaResponse<T> {
  private constructor(
    public readonly data: T[],
    public readonly total: number, // cantidad total que cumple los filtros, no solo la página
    public readonly pagina: number,
    public readonly totalPaginas: number,
  ) {}

  static crear<T>(data: T[], total: number, pagina: number, limite: number): PaginaResponse<T> {
    return new PaginaResponse(data, total, pagina, Math.max(1, Math.ceil(total / limite)));
  }
}