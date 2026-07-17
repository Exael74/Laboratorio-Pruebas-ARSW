# ARSW | Estrategia Integral de Pruebas

## Laboratorio: Estrategia Integral de Pruebas para Aplicaciones Web y Microservicios

**Asignatura:** Arquitecturas de Software - ARSW  
**Autores:** Stiven Pardo, Diego Montes

---

## Tabla de Contenido

1. [Descripción](#descripción)
2. [Qué pedía la guía vs Qué se implementó](#qué-pedía-la-guía-vs-qué-se-implementó)
3. [Actividades solicitadas](#actividades-solicitadas)
4. [Reto final](#reto-final)
5. [Análisis técnico: tipos de pruebas](#análisis-técnico-tipos-de-pruebas)
6. [Estrategia de pruebas para CI/CD](#estrategia-de-pruebas-para-cicd)
7. [Reflexión: ¿Qué pruebas aportan más valor?](#reflexión-qué-pruebas-aportan-más-valor)
8. [Capturas de pantalla](#capturas-de-pantalla)
9. [Cómo ejecutar](#cómo-ejecutar)

---

## Descripción

Este repositorio contiene la implementación completa del laboratorio de pruebas de ARSW. Se construyó una API REST de pedidos (Orders) con Spring Boot y se aplicó una estrategia integral de pruebas por capas: unitarias, de API, de integración, E2E y de carga.

---

## Qué pedía la guía vs Qué se implementó

### Proyecto base Spring Boot (Sección 4)

| Elemento solicitado | Estado | Observaciones |
|---|---|---|
| Proyecto con Java 17+, Maven, Spring Web, Spring Data JPA, Validation, H2, Spring Boot Test | ✅ Implementado | `pom.xml` configurado con todas las dependencias solicitadas. Java 17. Spring Boot 3.4.0 |
| `TestingApplication.java` | ✅ Implementado | Clase principal de arranque |
| Entidad `Order` con campos id, customerId, total, status, createdAt | ✅ Implementado | Idéntica a la guía |
| DTO `CreateOrderRequest` con validaciones `@NotBlank` y `@Min(1)` | ✅ Implementado | Idéntico a la guía |
| DTO `OrderResponse` como record | ✅ Implementado | Idéntico a la guía |
| `OrderRepository` (JpaRepository) | ✅ Implementado | Idéntico a la guía |
| `OrderService` con lógica de creación y búsqueda, validación de tope máximo | ✅ Implementado | Idéntico a la guía |
| `OrderController` con POST `/orders` y GET `/orders/{id}` | ✅ Implementado | Idéntico a la guía |
| `GlobalExceptionHandler` | ✅ Implementado | **Adicional** a la guía. Maneja `IllegalArgumentException` y `MethodArgumentNotValidException` devolviendo HTTP 400 con mensaje JSON. Necesario para que las pruebas E2E de validación funcionen correctamente |

---

### Pruebas unitarias con JUnit y Mockito (Sección 5)

| Elemento solicitado | Estado | Observaciones |
|---|---|---|
| Test: crear pedido válido (`shouldCreateOrderWhenRequestIsValid`) | ✅ Implementado | Verifica que se crea correctamente y se llama a `save()` |
| Test: rechazar pedido que excede el límite (`shouldRejectOrderWhenTotalExceedsLimit`) | ✅ Implementado | Verifica la excepción y que `save()` nunca se invoca |
| **Actividad 1:** Test para `findById` retorna pedido existente | ✅ Implementado | `shouldReturnOrderWhenFoundById` — valida id, customerId, total y status |
| **Actividad 1:** Test para `findById` lanza excepción si no existe | ✅ Implementado | `shouldThrowExceptionWhenOrderNotFound` — valida `IllegalArgumentException` |

**Total de pruebas unitarias: 4**

---

### Pruebas de API con MockMvc (Sección 6)

| Elemento solicitado | Estado | Observaciones |
|---|---|---|
| Test: crear pedido vía POST (`shouldCreateOrder`) | ✅ Implementado | Valida HTTP 201, id, customerId y status |
| Test: rechazar request inválido (`shouldRejectInvalidRequest`) | ✅ Implementado | Valida HTTP 400 con customerId vacío y total negativo |
| **Actividad 2:** Test para GET `/orders/{id}` (`shouldFindOrderById`) | ✅ Implementado | Valida HTTP 200, id, customerId y status |
| Test adicional: GET con id inexistente (`shouldReturn404WhenOrderNotFound`) | ✅ Implementado | Valida HTTP 400 (Bad Request) cuando el pedido no existe |

**Total de pruebas de API: 4**

---

### Pruebas de integración con Spring Boot y Testcontainers (Sección 7)

| Elemento solicitado | Estado | Observaciones |
|---|---|---|
| Test de integración con `@SpringBootTest` y H2 (`shouldCreateAndFindOrder`) | ✅ Implementado | Crea y busca un pedido con el contexto completo de Spring |
| Test de integración: rechazar pedido que excede tope | ✅ Implementado | `shouldRejectOrderExceedingMaxTotal` |
| Test de integración: pedido no encontrado | ✅ Implementado | `shouldThrowWhenOrderNotFound` |
| Test con Testcontainers y PostgreSQL (`OrderIntegrationTestWithContainers`) | ✅ Implementado | Levanta un contenedor PostgreSQL 16-alpine. Requiere Docker instalado |
| Dependencias de Testcontainers en `pom.xml` | ✅ Implementado | `testcontainers-bom`, `junit-jupiter` y `postgresql` |
| **Actividad 3:** Explicar diferencia entre prueba unitaria, MockMvc e integración | ✅ Respondido | Ver sección [Análisis técnico](#análisis-técnico-tipos-de-pruebas) más abajo |

**Total de pruebas de integración: 3 (H2) + 1 (Testcontainers/PostgreSQL)**

---

### Pruebas automáticas de frontend con Playwright (Sección 8)

| Elemento solicitado | Estado | Observaciones |
|---|---|---|
| Proyecto Playwright en `frontend-tests/` | ✅ Implementado | `package.json` con `@playwright/test`, `playwright.config.js` configurado |
| **Actividad 4:** Prueba E2E: crear pedido exitosamente | ✅ Implementado | Envía POST a la API y valida HTTP 201 con todos los campos |
| **Actividad 4:** Prueba E2E: error si total inválido | ✅ Implementado | Envía total negativo y valida HTTP 400 |
| **Actividad 4:** Prueba E2E: consultar pedido por ID | ✅ Implementado | Crea un pedido, luego lo busca con GET y valida los datos |
| Pruebas adicionales: customerId vacío, pedido inexistente, excede máximo | ✅ Implementado | 3 pruebas adicionales que cubren más escenarios de error |

> **Nota:** Las pruebas Playwright se implementaron como pruebas de API (usando `request` de Playwright) ya que no existe un frontend visual. Esto es válido y funcional contra la API REST directamente.

**Total de pruebas E2E: 6**

---

### Pruebas de carga con k6 (Sección 9)

| Elemento solicitado | Estado | Observaciones |
|---|---|---|
| Script de carga básico con 10 VUs y 30s | ✅ Implementado | `k6/load-test-basic.js` — GET a `/orders/ORD-1` con checks de status y tiempo de respuesta |
| Script con stages y thresholds | ✅ Implementado | `k6/load-test-stages.js` — Ramp-up a 10 VUs (20s), pico a 30 VUs (30s), ramp-down (20s). Thresholds: fallo <5%, p95 <800ms |
| **Actividad 5:** Ejecutar y documentar resultados | ⏳ Pendiente | Requiere ejecutar `k6 run` con la app levantada. Ver sección [Capturas de pantalla](#capturas-de-pantalla) |

---

### Pipeline CI/CD con GitHub Actions (Sección 10)

| Elemento solicitado | Estado | Observaciones |
|---|---|---|
| Workflow de GitHub Actions para pruebas backend | ✅ Implementado | Job `backend-tests`: checkout, setup Java 17, `mvn test` |
| Workflow extendido con pruebas E2E | ✅ Implementado | Job `e2e-tests`: levanta la app Spring Boot, instala Playwright, ejecuta pruebas, sube reporte como artifact |

---

### Reto final (Sección 11.2)

| # | Requisito del reto | Estado |
|---|---|---|
| 1 | Implementar una prueba unitaria funcional | ✅ 4 pruebas unitarias funcionando |
| 2 | Implementar una prueba de API con MockMvc | ✅ 4 pruebas de API funcionando |
| 3 | Implementar una prueba de integración | ✅ 3 pruebas con H2 + 1 con Testcontainers |
| 4 | Proponer o implementar una prueba E2E de frontend | ✅ 6 pruebas E2E con Playwright |
| 5 | Crear un script k6 de carga | ✅ 2 scripts: básico y con stages/thresholds |
| 6 | Ejecutar las pruebas y anexar evidencia | ⏳ Pendiente: ejecutar k6 y capturas de pantalla |
| 7 | Analizar métricas de carga | ⏳ Pendiente: depende de ejecutar k6 |
| 8 | Proponer un pipeline de pruebas | ✅ GitHub Actions con 2 jobs |
| 9 | Reflexionar sobre qué pruebas aportan más valor | ✅ Ver sección [Reflexión](#reflexión-qué-pruebas-aportan-más-valor) |

---

## Actividades solicitadas

### Actividad 1 — Pruebas unitarias adicionales para `findById`

Se agregaron dos pruebas al archivo `OrderServiceTest.java`:

- **`shouldReturnOrderWhenFoundById`**: Simula que el repositorio retorna un pedido existente y valida que el servicio devuelve correctamente todos sus campos.
- **`shouldThrowExceptionWhenOrderNotFound`**: Simula que el repositorio retorna vacío y valida que el servicio lanza `IllegalArgumentException`.

### Actividad 2 — Prueba de API para GET `/orders/{id}`

Se agregó la prueba `shouldFindOrderById` en `OrderControllerTest.java`:

- Configura el mock del servicio para retornar un pedido.
- Hace un GET a `/orders/ORD-1`.
- Valida HTTP 200, id del pedido, customerId y status.

### Actividad 3 — Diferencia entre tipos de pruebas

Ver la sección completa en [Análisis técnico](#análisis-técnico-tipos-de-pruebas).

### Actividad 4 — Tres pruebas E2E de frontend

Se implementaron en `frontend-tests/tests/orders.spec.js`:

| Prueba | Flujo | Datos de entrada | Resultado esperado |
|---|---|---|---|
| Crear pedido exitosamente | POST `/orders` | customerId: "CUS-01", total: 120000 | HTTP 201, body con id, customerId, total, status="CREATED", createdAt |
| Error si total inválido | POST `/orders` | customerId: "CUS-01", total: -10 | HTTP 400 |
| Consultar pedido por ID | POST `/orders` → GET `/orders/{id}` | customerId: "CUS-02", total: 50000 | HTTP 200, body con id, customerId, total, status="CREATED" |

### Actividad 5 — Prueba de carga con k6

Los scripts están listos en la carpeta `k6/`. Para ejecutarlos y documentar los resultados, ver la sección [Capturas de pantalla](#capturas-de-pantalla).

---

## Análisis técnico: tipos de pruebas

### Diferencia entre prueba unitaria, MockMvc e integración (Actividad 3)

| Aspecto | Prueba Unitaria (Mockito) | Prueba de API (MockMvc) | Prueba de Integración (SpringBootTest) |
|---|---|---|---|
| **Qué valida** | Lógica de negocio de una clase aislada | Capa web: endpoints, HTTP status, JSON, validaciones | Interacción completa entre servicio, repositorio y base de datos |
| **Contexto de Spring** | No levanta contexto | Levanta solo la capa web (`@WebMvcTest`) | Levanta el contexto completo (`@SpringBootTest`) |
| **Dependencias** | Todas simuladas con mocks | El servicio se simula, el controlador es real | Todas reales (servicio, repositorio, BD) |
| **Rapidez** | Muy rápida (~0.1s) | Rápida (~2-3s) | Más lenta (~3-5s) |
| **Confianza** | Media: solo verifica lógica aislada | Media-alta: verifica contrato HTTP y serialización | Alta: verifica el flujo completo real |
| **Costo de mantenimiento** | Bajo | Medio: depende de cambios en la API | Medio-alto: depende de la BD y configuración |
| **Cuándo usarla** | Validar reglas de negocio, cálculos, condiciones | Validar contrato de la API, validaciones HTTP | Validar que todo funciona junto antes de desplegar |

---

## Estrategia de pruebas para CI/CD

### Actividad integradora — Estrategia para aplicación e-commerce

Para una aplicación de comercio electrónico (React + Spring Boot + PostgreSQL + AWS):

| Tipo de prueba | Herramientas | Capa que valida | Momento en el pipeline | Errores que detecta |
|---|---|---|---|---|
| Unitaria | JUnit, Mockito, Jest | Lógica de negocio, componentes React | Cada commit | Errores de lógica, regresiones en cálculos |
| API | MockMvc, REST Assured | Endpoints REST, contratos JSON | Cada commit | Contratos rotos, validaciones faltantes, status HTTP incorrectos |
| Integración | SpringBootTest, Testcontainers | Servicio + repositorio + BD | Pull request | Queries incorrectas, problemas de persistencia, transacciones |
| E2E Frontend | Playwright | Flujos completos del usuario | Pull request | Flujos rotos, problemas de navegación, errores de UI |
| Carga | k6 | Rendimiento bajo demanda | Antes de release | Cuellos de botella, degradación, límites de concurrencia |
| Seguridad | OWASP ZAP | Autenticación, autorización | Antes de release | Vulnerabilidades, inyecciones, accesos no autorizados |

---

## Reflexión: ¿Qué pruebas aportan más valor?

Las **pruebas unitarias** aportan el mayor valor por su relación costo-beneficio: son rápidas, baratas, fáciles de mantener y detectan la mayoría de errores de lógica de negocio. Son la base de la pirámide de pruebas.

Las **pruebas de integración** aportan la mayor confianza: verifican que los componentes realmente funcionan juntos con una base de datos real. Un sistema puede pasar todas las pruebas unitarias y fallar en integración por un query mal formado o un problema de configuración.

Las **pruebas de carga** son las más difíciles de reemplazar: son la única forma de saber si el sistema aguanta la demanda real. Ningún otro tipo de prueba puede revelar cuellos de botella de rendimiento.

La estrategia óptima es una **combinación equilibrada**: muchas pruebas unitarias rápidas, pruebas de integración para flujos críticos, pruebas de API para el contrato, pruebas E2E para los flujos más importantes del usuario, y pruebas de carga antes de cada release.

---

## Capturas de pantalla

Las siguientes capturas deben agregarse al repositorio en una carpeta `img/`:

### Capturas necesarias y cómo tomarlas

1. **Ejecución exitosa de pruebas unitarias + API + integración:**
   - Ejecutar: `mvn test -Dtest="OrderServiceTest,OrderControllerTest,OrderIntegrationTest"`
   - Capturar la terminal mostrando "Tests run: 11, Failures: 0, Errors: 0" y "BUILD SUCCESS"
   ![Tests de backend (unitarias + API + integración)](img/backend-tests.png)

2. **Ejecución de pruebas Playwright:**
   - Primero levantar la app: `mvn spring-boot:run`
   - En otra terminal: `cd frontend-tests && npm install && npx playwright install chromium && npx playwright test`
   - Capturar la terminal mostrando los resultados de los 6 tests
   - También se puede capturar el reporte HTML con `npx playwright show-report`
   ![Tests Playwright (E2E)](img/playwright-tests.png)


3. **Ejecución de pruebas de carga k6:**
   - Primero levantar la app: `mvn spring-boot:run`
   - En otra terminal: `k6 run k6/load-test-stages.js`
   - Capturar la salida completa de k6 mostrando: VUs, duración, total de solicitudes, % de fallos, p95 de latencia, resultado de thresholds
   ![Pruebas de carga con k6](img/k6-load-tests.png)


---

## Cómo ejecutar

### Requisitos previos

- Java 17 o superior
- Maven
- Node.js 18+ (para Playwright)
- k6 instalado (para pruebas de carga)
- Docker (solo para Testcontainers)

### Pruebas de backend

```bash
# Todas las pruebas (excepto Testcontainers)
mvn test -Dtest="OrderServiceTest,OrderControllerTest,OrderIntegrationTest"

# Solo unitarias
mvn test -Dtest="OrderServiceTest"

# Solo API
mvn test -Dtest="OrderControllerTest"

# Solo integración con H2
mvn test -Dtest="OrderIntegrationTest"

# Integración con Testcontainers (requiere Docker)
mvn test -Dtest="OrderIntegrationTestWithContainers"
```

### Pruebas E2E con Playwright

```bash
# 1. Levantar la aplicación
mvn spring-boot:run

# 2. En otra terminal
cd frontend-tests
npm install
npx playwright install chromium
npx playwright test

# Ver reporte visual
npx playwright show-report
```

### Pruebas de carga con k6

```bash
# 1. Levantar la aplicación
mvn spring-boot:run

# 2. En otra terminal - prueba básica
k6 run k6/load-test-basic.js

# Prueba con stages y thresholds
k6 run k6/load-test-stages.js
```
