# Circuvia Component Engine

Components are now data-driven in `components.js`.

Each definition contains:
- id
- name
- category
- kind
- pins
- properties

To add a new component, add one object to `COMPONENTS`. The library, drag/drop item, pin list, canvas component and inspector are generated automatically.

The current release is the component/wiring engine foundation. It does not yet execute arbitrary Arduino C++ or solve analog/electrical equations.
