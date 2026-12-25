# First components of ui-kit

Start `@jsisques/ui-kit` with the tooling of `@jsisques/react-kit`, a theme and seven components.

## Specs

- S1: "una libreria de componentes propia customizable con temas y tal para usarlo en todos mis proyectos"
- S2: Components: "Paginación, Cabecera de tabla ordenable, Campo de formulario con errores, Básicos: Button, Input, Card, Dialog"
- S3: "si [...] veo un bug en gardenia por ejemplo tengo que corregirlo ahí en scaffold y en el resto de donde se use": a package, so a bug is fixed once
- S4: "que en los proyectos ya tenga todo wired": the components take what the hooks of react-kit return

## Tasks

- [x] T1 (S1, S3) Tooling, CI and release. Inline.
- [x] T2 (S1, S2, S4) Theme and components. Inline.
- [x] T3 (S1) README, ADRs and development guide. Inline.

## Log

- L1 (user, verbatim): "Tenemos que hacer esta issue https://github.com/JSisques/react-kit/issues/19"
- L2 (user, verbatim): "Si", to a package of its own, `@jsisques/ui-kit`, in a public repository. First consumer: the web application of scaffold.
