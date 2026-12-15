# Backrooms Experimento

Idealização e desenvolvimento: Douglas Corrêa Cavasso.

Jogo 3D experimental para navegador, com vinte cômodos e variações procedurais. A raiz `index.html` é a entrada oficial do portal, com acesso a `programa/interface/backrooms_3d_v2.html`. Abra o portal em um navegador moderno com WebGL. A dependência Three.js é carregada de CDN; conexão necessária. Controles por teclado/mouse e toque, ainda sem homologação física em celular.

**Perfil: web.** Não é um aplicativo desktop nativo, portanto não exige instalador Windows. Não declarar PWA ou execução offline sem implementação e testes.

## Validação
- `node --test tests/controls.test.cjs` (testes de controles e colisão, em contexto simulado).
- [Última bateria aprovada antes do novo portal](https://github.com/douglascorreacavasso/Backrooms_experimento/actions/runs/49470009181): 6 testes, 0 falhas. O portal novo possui referência para o arquivo de jogo existente; teste visual completo ainda pendente.

## English
Experimental browser-based 3D game with twenty rooms and procedural variations. Open index.html, select Play. Requires WebGL and internet access for the Three.js dependency. Desktop installation is not required. Mobile and visual validation remain pending.

## Normas
- [Protocolo Universal](https://github.com/douglascorreacavasso/DOCUMENTA-O-BASE/blob/main/PROTOCOLO.md).
- [PTSA v1.0](https://github.com/douglascorreacavasso/DOCUMENTA-O-BASE/blob/main/PTSA_PROTOCOLO_V1.0.md).

Licença de distribuição a confirmar pelo autor; respeitar licenças das dependências.
