-- =====================================================================
-- Kernel - Esquema provisional para MySQL 8 (Laragon)
-- Sistema de ingreso y salida de equipos tecnológicos
--
-- ADVERTENCIA: este script elimina y recrea las tablas de kernel_db.
-- Ejecutar con: mysql -u root < kernel_db.sql
-- =====================================================================

CREATE DATABASE IF NOT EXISTS kernel_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE kernel_db;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS Comprobantes;
DROP TABLE IF EXISTS RecepcionAccesorios;
DROP TABLE IF EXISTS Recepciones;
DROP TABLE IF EXISTS Equipos;
DROP TABLE IF EXISTS Usuarios;
DROP TABLE IF EXISTS Empleados;
DROP TABLE IF EXISTS Clientes;
DROP TABLE IF EXISTS Configuracion;
DROP TABLE IF EXISTS Estados;
DROP TABLE IF EXISTS Cargos;
DROP TABLE IF EXISTS ConfiguracionSunat;
SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================================
-- Catálogos
-- =====================================================================

CREATE TABLE Cargos (
    ID_CARGO   INT AUTO_INCREMENT PRIMARY KEY,
    carNombre  VARCHAR(80) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE Estados (
    ID_ESTADO INT PRIMARY KEY,
    Nombre    VARCHAR(50) NOT NULL UNIQUE,
    Color     VARCHAR(20) NOT NULL DEFAULT '#525252'
) ENGINE=InnoDB;

CREATE TABLE Configuracion (
    ID_CONFIGURACION INT AUTO_INCREMENT PRIMARY KEY,
    cfgEntidad       VARCHAR(20) NOT NULL,
    cfgNombre        VARCHAR(100) NOT NULL,
    cfgColor         VARCHAR(20) NULL,
    UNIQUE KEY uq_configuracion (cfgEntidad, cfgNombre)
) ENGINE=InnoDB;

CREATE TABLE Clientes (
    ID_CLIENTE     INT AUTO_INCREMENT PRIMARY KEY,
    TipoCliente    VARCHAR(10) NOT NULL DEFAULT 'Natural',
    Documento      VARCHAR(11) NOT NULL UNIQUE,
    cliNombres     VARCHAR(100) NULL,
    cliApellidos   VARCHAR(100) NULL,
    razon_social   VARCHAR(200) NULL,
    cliTelefono    VARCHAR(15) NULL,
    cliEmail       VARCHAR(150) NULL,
    cliDireccion   VARCHAR(255) NULL,
    FechaRegistro  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE Empleados (
    ID_EMPLEADO  INT AUTO_INCREMENT PRIMARY KEY,
    empNombres   VARCHAR(100) NOT NULL,
    empApellidos VARCHAR(100) NOT NULL,
    empTelefono  VARCHAR(15) NULL,
    empEmail     VARCHAR(150) NULL,
    ID_CARGO     INT NOT NULL,
    CONSTRAINT fk_empleado_cargo FOREIGN KEY (ID_CARGO) REFERENCES Cargos (ID_CARGO)
) ENGINE=InnoDB;

CREATE TABLE Usuarios (
    ID_USUARIO              INT AUTO_INCREMENT PRIMARY KEY,
    Usuario                 VARCHAR(50) NOT NULL UNIQUE,
    Contrasena              CHAR(64) NOT NULL,
    ID_EMPLEADO             INT NULL UNIQUE,
    palabra_de_recuperacion VARCHAR(150) NULL,
    Estado                  VARCHAR(10) NOT NULL DEFAULT 'Activo',
    CONSTRAINT fk_usuario_empleado FOREIGN KEY (ID_EMPLEADO)
        REFERENCES Empleados (ID_EMPLEADO) ON DELETE SET NULL
) ENGINE=InnoDB;

-- =====================================================================
-- Equipos y recepciones
-- =====================================================================

CREATE TABLE Equipos (
    ID_EQUIPO        INT AUTO_INCREMENT PRIMARY KEY,
    ID_CLIENTE       INT NOT NULL,
    ID_TIPO          INT NOT NULL,
    ID_MARCA         INT NOT NULL,
    Modelo           VARCHAR(100) NULL,
    Serie            VARCHAR(100) NULL,
    ContrasenaEquipo VARCHAR(100) NULL,
    FechaRegistro    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_equipo_cliente FOREIGN KEY (ID_CLIENTE) REFERENCES Clientes (ID_CLIENTE),
    CONSTRAINT fk_equipo_tipo FOREIGN KEY (ID_TIPO) REFERENCES Configuracion (ID_CONFIGURACION),
    CONSTRAINT fk_equipo_marca FOREIGN KEY (ID_MARCA) REFERENCES Configuracion (ID_CONFIGURACION),
    INDEX idx_equipo_cliente_serie (ID_CLIENTE, Serie)
) ENGINE=InnoDB;

CREATE TABLE Recepciones (
    ID_RECEPCION       INT AUTO_INCREMENT PRIMARY KEY,
    CodigoTicket       VARCHAR(50) NOT NULL UNIQUE,
    ID_EQUIPO          INT NOT NULL,
    ID_EMPLEADO        INT NOT NULL,
    ID_USUARIO         INT NOT NULL,
    ProblemaReportado  TEXT NOT NULL,
    Observaciones      TEXT NULL,
    EstadoFisico       VARCHAR(255) NULL,
    FechaRecepcion     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FechaEstimada      DATETIME NULL,
    CostoEstimado      DECIMAL(10,2) NOT NULL DEFAULT 0,
    Adelanto           DECIMAL(10,2) NOT NULL DEFAULT 0,
    Prioridad          VARCHAR(20) NOT NULL DEFAULT 'Normal',
    Diagnostico        TEXT NULL,
    Costo              DECIMAL(10,2) NOT NULL DEFAULT 0,
    ID_ESTADO          INT NOT NULL DEFAULT 1,
    FechaEntrega       DATETIME NULL,
    MetodoPago         VARCHAR(50) NULL,
    ID_USUARIO_ENTREGA INT NULL,
    TipoComprobante    CHAR(2) NULL,
    IncluyeIGV         TINYINT NULL,
    Subtotal           DECIMAL(10,2) NULL,
    IGV                DECIMAL(10,2) NULL,
    Total              DECIMAL(10,2) NULL,
    CONSTRAINT fk_recepcion_equipo FOREIGN KEY (ID_EQUIPO) REFERENCES Equipos (ID_EQUIPO),
    CONSTRAINT fk_recepcion_empleado FOREIGN KEY (ID_EMPLEADO) REFERENCES Empleados (ID_EMPLEADO),
    CONSTRAINT fk_recepcion_usuario FOREIGN KEY (ID_USUARIO) REFERENCES Usuarios (ID_USUARIO),
    CONSTRAINT fk_recepcion_estado FOREIGN KEY (ID_ESTADO) REFERENCES Estados (ID_ESTADO),
    CONSTRAINT fk_recepcion_usuario_entrega FOREIGN KEY (ID_USUARIO_ENTREGA)
        REFERENCES Usuarios (ID_USUARIO) ON DELETE SET NULL,
    INDEX idx_recepcion_estado (ID_ESTADO),
    INDEX idx_recepcion_fecha (FechaRecepcion)
) ENGINE=InnoDB;

CREATE TABLE RecepcionAccesorios (
    ID_RECEPCION_ACCESORIO INT AUTO_INCREMENT PRIMARY KEY,
    ID_EQUIPO              INT NOT NULL,
    ID_ACCESORIO           INT NOT NULL,
    Observacion            VARCHAR(255) NULL,
    CONSTRAINT fk_accesorio_equipo FOREIGN KEY (ID_EQUIPO) REFERENCES Equipos (ID_EQUIPO),
    CONSTRAINT fk_accesorio_config FOREIGN KEY (ID_ACCESORIO) REFERENCES Configuracion (ID_CONFIGURACION)
) ENGINE=InnoDB;

CREATE TABLE Comprobantes (
    ID_COMPROBANTE  INT AUTO_INCREMENT PRIMARY KEY,
    ID_RECEPCION    INT NOT NULL,
    TipoComprobante CHAR(2) NOT NULL,
    Serie           VARCHAR(4) NOT NULL,
    Correlativo     INT NOT NULL,
    Numero          VARCHAR(20) NOT NULL UNIQUE,
    FechaEmision    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Subtotal        DECIMAL(10,2) NOT NULL,
    IGV             DECIMAL(10,2) NOT NULL,
    Total           DECIMAL(10,2) NOT NULL,
    MetodoPago      VARCHAR(50) NULL,
    ID_USUARIO      INT NOT NULL,
    CONSTRAINT fk_comprobante_recepcion FOREIGN KEY (ID_RECEPCION) REFERENCES Recepciones (ID_RECEPCION),
    CONSTRAINT fk_comprobante_usuario FOREIGN KEY (ID_USUARIO) REFERENCES Usuarios (ID_USUARIO)
) ENGINE=InnoDB;

CREATE TABLE ConfiguracionSunat (
    ID_CONFIGURACION_SUNAT INT PRIMARY KEY DEFAULT 1,
    RUC                   CHAR(11) NULL,
    RazonSocial           VARCHAR(200) NULL,
    NombreComercial       VARCHAR(200) NULL,
    Direccion             VARCHAR(255) NULL,
    Ubigeo                CHAR(6) NULL,
    Distrito              VARCHAR(100) NULL,
    Provincia             VARCHAR(100) NULL,
    Departamento          VARCHAR(100) NULL,
    UsuarioSOL            VARCHAR(100) NULL,
    ClaveSOL              VARCHAR(100) NULL,
    CertificadoPassword   VARCHAR(100) NULL,
    CertificadoRuta       VARCHAR(255) NULL,
    EntornoSUNAT          TINYINT NOT NULL DEFAULT 0,
    ActualizadoEn         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- =====================================================================
-- Datos iniciales
-- =====================================================================

INSERT INTO Cargos (ID_CARGO, carNombre) VALUES
    (1, 'Administrador'),
    (2, 'Técnico'),
    (3, 'Recepcionista'),
    (4, 'Cajero');

INSERT INTO Estados (ID_ESTADO, Nombre, Color) VALUES
    (1, 'Recepcionado', '#8b5cf6'),
    (2, 'En Reparación', '#f59e0b'),
    (3, 'Terminado', '#22c55e'),
    (4, 'Entregado', '#0ea5e9');

INSERT INTO Configuracion (ID_CONFIGURACION, cfgEntidad, cfgNombre, cfgColor) VALUES
    (1,  'TIPO', 'Laptop', '#3b82f6'),
    (2,  'TIPO', 'Desktop', '#3b82f6'),
    (3,  'TIPO', 'Impresora', '#3b82f6'),
    (4,  'TIPO', 'Celular', '#3b82f6'),
    (5,  'MARCA', 'HP', NULL),
    (6,  'MARCA', 'Lenovo', NULL),
    (7,  'MARCA', 'Dell', NULL),
    (8,  'MARCA', 'Epson', NULL),
    (9,  'MARCA', 'Samsung', NULL),
    (10, 'ACCESORIO', 'Cargador', NULL),
    (11, 'ACCESORIO', 'Mouse', NULL),
    (12, 'ACCESORIO', 'Maletín', NULL),
    (13, 'ACCESORIO', 'Cable de poder', NULL),
    (14, 'ACCESORIO', 'Audífonos', NULL);

INSERT INTO Empleados (ID_EMPLEADO, empNombres, empApellidos, empTelefono, empEmail, ID_CARGO) VALUES
    (1, 'Administrador', 'del Sistema', '999999999', 'admin@kernel.local', 1),
    (2, 'Técnico', 'de Prueba', '988888888', 'tecnico@kernel.local', 2);

-- Contraseña: 123456 (SHA-256)
INSERT INTO Usuarios (ID_USUARIO, Usuario, Contrasena, ID_EMPLEADO, palabra_de_recuperacion, Estado) VALUES
    (1, 'admin', SHA2('123456', 256), 1, 'kernel', 'Activo');

INSERT INTO Clientes (ID_CLIENTE, TipoCliente, Documento, cliNombres, cliApellidos, razon_social, cliTelefono, cliEmail, cliDireccion) VALUES
    (1, 'Natural', '12345678', 'Cliente', 'de Prueba', NULL, '999888777', 'cliente@kernel.local', 'Av. Principal 123'),
    (2, 'Empresa', '20123456789', NULL, NULL, 'Empresa de Prueba S.A.C.', '977777777', 'empresa@kernel.local', 'Jr. Comercio 456');

INSERT INTO ConfiguracionSunat (ID_CONFIGURACION_SUNAT, RUC, RazonSocial, NombreComercial, Direccion,
    Ubigeo, Distrito, Provincia, Departamento, EntornoSUNAT) VALUES
    (1, '20573098146', 'KERNEL S.A.C.', 'KERNEL', 'Av. Daniel Alcides Carrión #108 B',
     '190101', 'San Juan', 'Pasco', 'Pasco', 0);

-- =====================================================================
-- Procedimientos almacenados
-- =====================================================================

DELIMITER $$

DROP PROCEDURE IF EXISTS uspIniciarSesion$$
CREATE PROCEDURE uspIniciarSesion(
    IN p_usuario VARCHAR(50),
    IN p_contrasena CHAR(64)
)
BEGIN
    SELECT u.ID_USUARIO,
           u.Usuario,
           u.ID_EMPLEADO,
           u.palabra_de_recuperacion,
           u.Estado,
           c.carNombre AS Cargo,
           e.empNombres,
           e.empApellidos,
           CONCAT(e.empNombres, ' ', e.empApellidos) AS NombreEmpleado
    FROM Usuarios u
    JOIN Empleados e ON e.ID_EMPLEADO = u.ID_EMPLEADO
    JOIN Cargos c ON c.ID_CARGO = e.ID_CARGO
    WHERE u.Usuario = p_usuario
      AND u.Contrasena = p_contrasena
      AND u.Estado = 'Activo'
    LIMIT 1;
END$$

DROP PROCEDURE IF EXISTS uspGestionarUsuarios$$
CREATE PROCEDURE uspGestionarUsuarios(
    IN p_accion VARCHAR(20),
    IN p_id INT,
    IN p_usuario VARCHAR(50),
    IN p_contrasena CHAR(64),
    IN p_idEmpleado INT,
    IN p_palabra VARCHAR(150),
    IN p_estado VARCHAR(10)
)
BEGIN
    IF p_accion = 'LISTAR' THEN
        SELECT u.ID_USUARIO,
               u.Usuario,
               u.ID_EMPLEADO,
               TRIM(CONCAT(e.empNombres, ' ', e.empApellidos)) AS NombreEmpleado,
               c.carNombre AS Rol,
               u.Estado,
               u.palabra_de_recuperacion
        FROM Usuarios u
        LEFT JOIN Empleados e ON e.ID_EMPLEADO = u.ID_EMPLEADO
        LEFT JOIN Cargos c ON c.ID_CARGO = e.ID_CARGO
        ORDER BY u.ID_USUARIO;
    ELSEIF p_accion = 'CREAR' THEN
        INSERT INTO Usuarios (Usuario, Contrasena, ID_EMPLEADO, palabra_de_recuperacion, Estado)
        VALUES (p_usuario, p_contrasena, p_idEmpleado, p_palabra, 'Activo');
    ELSEIF p_accion = 'EDITAR' THEN
        UPDATE Usuarios
        SET Usuario = p_usuario,
            Contrasena = COALESCE(p_contrasena, Contrasena),
            palabra_de_recuperacion = p_palabra,
            Estado = COALESCE(p_estado, Estado)
        WHERE ID_USUARIO = p_id;
    ELSEIF p_accion = 'ELIMINAR' THEN
        DELETE FROM Usuarios WHERE ID_USUARIO = p_id;
    END IF;
END$$

DROP PROCEDURE IF EXISTS uspGestionarPersonal$$
CREATE PROCEDURE uspGestionarPersonal(
    IN p_accion VARCHAR(20),
    IN p_id INT,
    IN p_nombres VARCHAR(100),
    IN p_apellidos VARCHAR(100),
    IN p_telefono VARCHAR(15),
    IN p_email VARCHAR(150),
    IN p_idCargo INT
)
BEGIN
    IF p_accion = 'LISTAR' THEN
        SELECT e.ID_EMPLEADO,
               e.empNombres,
               e.empApellidos,
               e.empTelefono,
               e.empEmail,
               e.ID_CARGO,
               c.carNombre AS Cargo,
               IF(u.ID_USUARIO IS NULL, 'Sin Acceso', 'Con Acceso') AS EstadoSistema
        FROM Empleados e
        JOIN Cargos c ON c.ID_CARGO = e.ID_CARGO
        LEFT JOIN Usuarios u ON u.ID_EMPLEADO = e.ID_EMPLEADO
        ORDER BY e.ID_EMPLEADO;
    ELSEIF p_accion = 'CARGOS' THEN
        SELECT ID_CARGO, carNombre FROM Cargos ORDER BY carNombre;
    ELSEIF p_accion = 'REGISTRAR' THEN
        INSERT INTO Empleados (empNombres, empApellidos, empTelefono, empEmail, ID_CARGO)
        VALUES (p_nombres, p_apellidos, p_telefono, p_email, p_idCargo);
    ELSEIF p_accion = 'EDITAR' THEN
        UPDATE Empleados
        SET empNombres = p_nombres,
            empApellidos = p_apellidos,
            empTelefono = p_telefono,
            empEmail = p_email,
            ID_CARGO = p_idCargo
        WHERE ID_EMPLEADO = p_id;
    ELSEIF p_accion = 'ELIMINAR' THEN
        DELETE FROM Empleados WHERE ID_EMPLEADO = p_id;
    END IF;
END$$

DROP PROCEDURE IF EXISTS uspGestionarClientes$$
CREATE PROCEDURE uspGestionarClientes(
    IN p_accion VARCHAR(20),
    IN p_id INT,
    IN p_documento VARCHAR(11),
    IN p_nombre1 VARCHAR(200),
    IN p_nombre2 VARCHAR(100),
    IN p_telefono VARCHAR(15),
    IN p_email VARCHAR(150),
    IN p_direccion VARCHAR(255),
    IN p_tipo VARCHAR(10)
)
BEGIN
    IF p_accion = 'LISTAR' THEN
        SELECT ID_CLIENTE,
               TipoCliente AS Tipo,
               IF(TipoCliente = 'Empresa', razon_social,
                  CONCAT_WS(' ', cliNombres, cliApellidos)) AS Nombre,
               Documento,
               cliNombres,
               cliApellidos,
               razon_social,
               cliTelefono,
               cliEmail,
               cliDireccion
        FROM Clientes
        ORDER BY ID_CLIENTE DESC;
    ELSEIF p_accion = 'REGISTRAR_NATURAL' THEN
        INSERT INTO Clientes (TipoCliente, Documento, cliNombres, cliApellidos,
                              cliTelefono, cliEmail, cliDireccion)
        VALUES ('Natural', p_documento, p_nombre1, p_nombre2, p_telefono, p_email, p_direccion);
    ELSEIF p_accion = 'REGISTRAR_EMPRESA' THEN
        INSERT INTO Clientes (TipoCliente, Documento, razon_social,
                              cliTelefono, cliEmail, cliDireccion)
        VALUES ('Empresa', p_documento, p_nombre1, p_telefono, p_email, p_direccion);
    ELSEIF p_accion = 'EDITAR' THEN
        UPDATE Clientes
        SET TipoCliente = IF(p_tipo = 'empresa', 'Empresa', 'Natural'),
            Documento = p_documento,
            cliNombres = IF(p_tipo = 'empresa', NULL, p_nombre1),
            cliApellidos = IF(p_tipo = 'empresa', NULL, p_nombre2),
            razon_social = IF(p_tipo = 'empresa', p_nombre1, NULL),
            cliTelefono = p_telefono,
            cliEmail = p_email,
            cliDireccion = p_direccion
        WHERE ID_CLIENTE = p_id;
    ELSEIF p_accion = 'ELIMINAR' THEN
        DELETE FROM Clientes WHERE ID_CLIENTE = p_id;
    END IF;
END$$

DROP PROCEDURE IF EXISTS uspGestionarConfiguracion$$
CREATE PROCEDURE uspGestionarConfiguracion(
    IN p_accion VARCHAR(20),
    IN p_entidad VARCHAR(20),
    IN p_id INT,
    IN p_nombre VARCHAR(100),
    IN p_color VARCHAR(20)
)
BEGIN
    IF p_entidad = 'CARGO' THEN
        IF p_accion = 'LISTAR' THEN
            SELECT ID_CARGO AS id, carNombre AS nombre, NULL AS color
            FROM Cargos ORDER BY carNombre;
        ELSEIF p_accion = 'GUARDAR' THEN
            INSERT INTO Cargos (carNombre) VALUES (p_nombre);
        ELSEIF p_accion = 'EDITAR' THEN
            UPDATE Cargos SET carNombre = p_nombre WHERE ID_CARGO = p_id;
        ELSEIF p_accion = 'ELIMINAR' THEN
            DELETE FROM Cargos WHERE ID_CARGO = p_id;
        END IF;
    ELSEIF p_entidad = 'ESTADO' THEN
        IF p_accion = 'LISTAR' THEN
            SELECT ID_ESTADO AS id, Nombre AS nombre, Color AS color
            FROM Estados ORDER BY ID_ESTADO;
        ELSEIF p_accion = 'GUARDAR' THEN
            INSERT INTO Estados (Nombre, Color)
            VALUES (p_nombre, COALESCE(p_color, '#525252'));
        ELSEIF p_accion = 'EDITAR' THEN
            UPDATE Estados
            SET Nombre = p_nombre, Color = COALESCE(p_color, Color)
            WHERE ID_ESTADO = p_id;
        ELSEIF p_accion = 'ELIMINAR' THEN
            DELETE FROM Estados WHERE ID_ESTADO = p_id;
        END IF;
    ELSE
        IF p_accion = 'LISTAR' THEN
            SELECT ID_CONFIGURACION AS id, cfgNombre AS nombre, cfgColor AS color
            FROM Configuracion
            WHERE cfgEntidad = p_entidad
            ORDER BY cfgNombre;
        ELSEIF p_accion = 'GUARDAR' THEN
            INSERT INTO Configuracion (cfgEntidad, cfgNombre, cfgColor)
            VALUES (p_entidad, p_nombre, p_color);
        ELSEIF p_accion = 'EDITAR' THEN
            UPDATE Configuracion
            SET cfgNombre = p_nombre, cfgColor = COALESCE(p_color, cfgColor)
            WHERE ID_CONFIGURACION = p_id AND cfgEntidad = p_entidad;
        ELSEIF p_accion = 'ELIMINAR' THEN
            DELETE FROM Configuracion
            WHERE ID_CONFIGURACION = p_id AND cfgEntidad = p_entidad;
        END IF;
    END IF;
END$$

DROP PROCEDURE IF EXISTS uspGestionarRecepciones$$
CREATE PROCEDURE uspGestionarRecepciones(
    IN p_accion VARCHAR(20),
    IN p_idCliente INT,
    IN p_idPersonal INT,
    IN p_idUsuario INT,
    IN p_idTipo INT,
    IN p_idMarca INT,
    IN p_modelo VARCHAR(100),
    IN p_serie VARCHAR(100),
    IN p_contrasena VARCHAR(100),
    IN p_problema TEXT,
    IN p_observaciones TEXT,
    IN p_estadoFisico VARCHAR(255),
    IN p_fechaEstimada DATETIME,
    IN p_costo DECIMAL(10,2),
    IN p_adelanto DECIMAL(10,2),
    IN p_prioridad VARCHAR(20)
)
BEGIN
    DECLARE v_idEquipo INT DEFAULT NULL;
    DECLARE v_idRecepcion INT;
    DECLARE v_ticket VARCHAR(50);

    IF p_accion = 'REGISTRAR' THEN
        IF p_serie IS NOT NULL AND p_serie <> '' THEN
            SELECT ID_EQUIPO INTO v_idEquipo
            FROM Equipos
            WHERE ID_CLIENTE = p_idCliente AND Serie = p_serie
            LIMIT 1;
        END IF;

        IF v_idEquipo IS NULL THEN
            INSERT INTO Equipos (ID_CLIENTE, ID_TIPO, ID_MARCA, Modelo, Serie, ContrasenaEquipo)
            VALUES (p_idCliente, p_idTipo, p_idMarca, p_modelo, p_serie, p_contrasena);
            SET v_idEquipo = LAST_INSERT_ID();
        ELSE
            UPDATE Equipos
            SET ID_TIPO = p_idTipo,
                ID_MARCA = p_idMarca,
                Modelo = p_modelo,
                ContrasenaEquipo = p_contrasena
            WHERE ID_EQUIPO = v_idEquipo;
        END IF;

        INSERT INTO Recepciones (CodigoTicket, ID_EQUIPO, ID_EMPLEADO, ID_USUARIO,
                                 ProblemaReportado, Observaciones, EstadoFisico,
                                 FechaEstimada, CostoEstimado, Adelanto, Prioridad, ID_ESTADO)
        VALUES (CONCAT('TMP-', UUID()), v_idEquipo, p_idPersonal, p_idUsuario,
                p_problema, p_observaciones, p_estadoFisico, p_fechaEstimada,
                COALESCE(p_costo, 0), COALESCE(p_adelanto, 0),
                COALESCE(p_prioridad, 'Normal'), 1);

        SET v_idRecepcion = LAST_INSERT_ID();
        SET v_ticket = CONCAT('TK-', LPAD(v_idRecepcion, 6, '0'));
        UPDATE Recepciones SET CodigoTicket = v_ticket WHERE ID_RECEPCION = v_idRecepcion;

        SELECT 1 AS success,
               CONCAT('Recepción registrada. Ticket: ', v_ticket) AS message,
               v_idEquipo AS idEquipoGenerado,
               v_idRecepcion AS idRecepcionGenerado,
               v_ticket AS ticket;
    END IF;
END$$

DROP PROCEDURE IF EXISTS uspAgregarAccesorioAEquipo$$
CREATE PROCEDURE uspAgregarAccesorioAEquipo(
    IN p_idEquipo INT,
    IN p_idAccesorio INT,
    IN p_observacion VARCHAR(255)
)
BEGIN
    INSERT INTO RecepcionAccesorios (ID_EQUIPO, ID_ACCESORIO, Observacion)
    VALUES (p_idEquipo, p_idAccesorio, COALESCE(p_observacion, 'Estado estándar'));
END$$

DROP PROCEDURE IF EXISTS uspObtenerDatosTicket$$
CREATE PROCEDURE uspObtenerDatosTicket(
    IN p_ticket VARCHAR(50)
)
BEGIN
    SELECT r.CodigoTicket,
           DATE_FORMAT(r.FechaRecepcion, '%Y-%m-%d %H:%i:%s') AS FechaRecepcion,
           IF(c.TipoCliente = 'Empresa', c.razon_social,
              CONCAT_WS(' ', c.cliNombres, c.cliApellidos)) AS ClienteNombre,
           c.Documento,
           c.cliTelefono AS Telefono,
           c.cliDireccion AS Direccion,
           t.cfgNombre AS Tipo,
           m.cfgNombre AS Marca,
           e.Modelo,
           e.Serie,
           e.ContrasenaEquipo AS Contrasena,
           r.ProblemaReportado AS FallaCliente,
           r.EstadoFisico,
           DATE_FORMAT(r.FechaEstimada, '%Y-%m-%d %H:%i:%s') AS FechaEstimada,
           r.CostoEstimado,
           r.Adelanto,
           CONCAT(emp.empNombres, ' ', emp.empApellidos) AS Tecnico,
           r.Diagnostico,
           r.Costo,
           r.ID_ESTADO
    FROM Recepciones r
    JOIN Equipos e ON e.ID_EQUIPO = r.ID_EQUIPO
    JOIN Clientes c ON c.ID_CLIENTE = e.ID_CLIENTE
    JOIN Configuracion t ON t.ID_CONFIGURACION = e.ID_TIPO
    JOIN Configuracion m ON m.ID_CONFIGURACION = e.ID_MARCA
    JOIN Empleados emp ON emp.ID_EMPLEADO = r.ID_EMPLEADO
    WHERE r.CodigoTicket = p_ticket
    LIMIT 1;
END$$

DROP PROCEDURE IF EXISTS uspListarTicketsTaller$$
CREATE PROCEDURE uspListarTicketsTaller()
BEGIN
    SELECT r.ID_RECEPCION,
           r.CodigoTicket,
           IF(c.TipoCliente = 'Empresa', c.razon_social,
              CONCAT_WS(' ', c.cliNombres, c.cliApellidos)) AS Cliente,
           CONCAT(t.cfgNombre, ' ', m.cfgNombre, ' ', COALESCE(e.Modelo, '')) AS Equipo,
           r.ProblemaReportado AS Falla,
           r.Diagnostico,
           COALESCE(NULLIF(r.Costo, 0), r.CostoEstimado, 0) AS Costo,
           DATE_FORMAT(r.FechaRecepcion, '%d/%m/%Y %H:%i') AS FechaIngreso,
           DATE_FORMAT(r.FechaEntrega, '%d/%m/%Y %H:%i') AS FechaEntrega,
           r.ID_ESTADO AS EstadoId
    FROM Recepciones r
    JOIN Equipos e ON e.ID_EQUIPO = r.ID_EQUIPO
    JOIN Clientes c ON c.ID_CLIENTE = e.ID_CLIENTE
    JOIN Configuracion t ON t.ID_CONFIGURACION = e.ID_TIPO
    JOIN Configuracion m ON m.ID_CONFIGURACION = e.ID_MARCA
    ORDER BY r.ID_RECEPCION DESC;
END$$

DROP PROCEDURE IF EXISTS uspActualizarDiagnostico$$
CREATE PROCEDURE uspActualizarDiagnostico(
    IN p_idRecepcion INT,
    IN p_diagnostico TEXT,
    IN p_costo DECIMAL(10,2),
    IN p_estado INT,
    IN p_idUsuario INT
)
BEGIN
    UPDATE Recepciones
    SET Diagnostico = p_diagnostico,
        Costo = COALESCE(p_costo, Costo),
        ID_ESTADO = p_estado,
        FechaEntrega = IF(p_estado = 4, COALESCE(FechaEntrega, NOW()), FechaEntrega),
        ID_USUARIO_ENTREGA = IF(p_estado = 4, p_idUsuario, ID_USUARIO_ENTREGA)
    WHERE ID_RECEPCION = p_idRecepcion;
END$$

DROP PROCEDURE IF EXISTS uspBuscarTicketCaja$$
CREATE PROCEDURE uspBuscarTicketCaja(
    IN p_codigo VARCHAR(50)
)
BEGIN
    SELECT r.ID_RECEPCION AS id,
           r.CodigoTicket AS codigo,
           IF(c.TipoCliente = 'Empresa', c.razon_social,
              CONCAT_WS(' ', c.cliNombres, c.cliApellidos)) AS cliente,
           c.cliTelefono AS telefono,
           CONCAT(t.cfgNombre, ' ', m.cfgNombre, ' ', COALESCE(e.Modelo, '')) AS equipo,
           r.Diagnostico AS diagnostico,
           COALESCE(NULLIF(r.Costo, 0), r.CostoEstimado, 0) AS costoTotal,
           r.Adelanto AS adelanto,
           GREATEST(COALESCE(NULLIF(r.Costo, 0), r.CostoEstimado, 0) - r.Adelanto, 0) AS saldo,
           r.ID_ESTADO AS estado
    FROM Recepciones r
    JOIN Equipos e ON e.ID_EQUIPO = r.ID_EQUIPO
    JOIN Clientes c ON c.ID_CLIENTE = e.ID_CLIENTE
    JOIN Configuracion t ON t.ID_CONFIGURACION = e.ID_TIPO
    JOIN Configuracion m ON m.ID_CONFIGURACION = e.ID_MARCA
    WHERE r.CodigoTicket = p_codigo
    LIMIT 1;
END$$

DROP PROCEDURE IF EXISTS uspProcesarEntregaCaja$$
CREATE PROCEDURE uspProcesarEntregaCaja(
    IN p_idRecepcion INT,
    IN p_idUsuario INT,
    IN p_metodoPago VARCHAR(50),
    IN p_incluyeIGV TINYINT,
    IN p_tipoComprobante CHAR(2)
)
BEGIN
    DECLARE v_costo DECIMAL(10,2) DEFAULT 0;
    DECLARE v_total DECIMAL(10,2) DEFAULT 0;
    DECLARE v_subtotal DECIMAL(10,2) DEFAULT 0;
    DECLARE v_igv DECIMAL(10,2) DEFAULT 0;
    DECLARE v_serie VARCHAR(4);
    DECLARE v_correlativo INT;
    DECLARE v_numero VARCHAR(20);
    DECLARE v_estado INT DEFAULT 1;

    SELECT COALESCE(NULLIF(Costo, 0), CostoEstimado, 0), ID_ESTADO
    INTO v_costo, v_estado
    FROM Recepciones
    WHERE ID_RECEPCION = p_idRecepcion;

    IF v_estado = 4 THEN
        SELECT 0 AS success, 'El equipo ya fue entregado.' AS message;
    ELSE
        IF p_incluyeIGV = 1 THEN
            SET v_total = v_costo;
            SET v_subtotal = ROUND(v_total / 1.18, 2);
            SET v_igv = ROUND(v_total - v_subtotal, 2);
        ELSE
            SET v_subtotal = v_costo;
            SET v_igv = ROUND(v_costo * 0.18, 2);
            SET v_total = v_subtotal + v_igv;
        END IF;

        UPDATE Recepciones
        SET ID_ESTADO = 4,
            FechaEntrega = COALESCE(FechaEntrega, NOW()),
            MetodoPago = p_metodoPago,
            ID_USUARIO_ENTREGA = p_idUsuario,
            TipoComprobante = p_tipoComprobante,
            IncluyeIGV = p_incluyeIGV,
            Subtotal = v_subtotal,
            IGV = v_igv,
            Total = v_total
        WHERE ID_RECEPCION = p_idRecepcion;

        SET v_serie = CASE p_tipoComprobante
            WHEN '01' THEN 'F001'
            WHEN '03' THEN 'B001'
            ELSE 'T001'
        END;

        SELECT COALESCE(MAX(ID_COMPROBANTE), 0) + 1 INTO v_correlativo FROM Comprobantes;
        SET v_numero = CONCAT(v_serie, '-', LPAD(v_correlativo, 8, '0'));

        INSERT INTO Comprobantes (ID_RECEPCION, TipoComprobante, Serie, Correlativo, Numero,
                                  FechaEmision, Subtotal, IGV, Total, MetodoPago, ID_USUARIO)
        VALUES (p_idRecepcion, p_tipoComprobante, v_serie, v_correlativo, v_numero,
                NOW(), v_subtotal, v_igv, v_total, p_metodoPago, p_idUsuario);

        SELECT 1 AS success,
               CONCAT('Entrega registrada. Total: S/ ', FORMAT(v_total, 2),
                      '. Comprobante: ', v_numero) AS message;
    END IF;
END$$

DROP PROCEDURE IF EXISTS uspBuscarHistorialCliente$$
CREATE PROCEDURE uspBuscarHistorialCliente(
    IN p_documento VARCHAR(11)
)
BEGIN
    SELECT c.razon_social AS RazonSocial,
           c.cliNombres AS Nombres,
           c.cliApellidos AS Apellidos,
           c.Documento,
           c.cliTelefono AS Telefono,
           c.cliDireccion AS Direccion,
           e.ID_EQUIPO,
           t.cfgNombre AS TipoEquipo,
           m.cfgNombre AS Marca,
           e.Modelo,
           e.Serie,
           r.CodigoTicket,
           DATE_FORMAT(r.FechaRecepcion, '%d/%m/%Y') AS Fecha,
           es.Nombre AS EstadoTicket,
           r.ProblemaReportado AS Falla,
           r.Diagnostico,
           COALESCE(NULLIF(r.Costo, 0), r.CostoEstimado, 0) AS Costo
    FROM Clientes c
    LEFT JOIN Equipos e ON e.ID_CLIENTE = c.ID_CLIENTE
    LEFT JOIN Configuracion t ON t.ID_CONFIGURACION = e.ID_TIPO
    LEFT JOIN Configuracion m ON m.ID_CONFIGURACION = e.ID_MARCA
    LEFT JOIN Recepciones r ON r.ID_EQUIPO = e.ID_EQUIPO
    LEFT JOIN Estados es ON es.ID_ESTADO = r.ID_ESTADO
    WHERE c.Documento = p_documento
    ORDER BY e.ID_EQUIPO, r.FechaRecepcion DESC;
END$$

DROP PROCEDURE IF EXISTS uspDashboardStats$$
CREATE PROCEDURE uspDashboardStats()
BEGIN
    SELECT
        (SELECT COUNT(*) FROM Recepciones WHERE ID_ESTADO IN (1, 2)) AS EquiposTaller,
        (SELECT COUNT(*) FROM Recepciones WHERE ID_ESTADO = 3) AS ListosEntrega,
        (SELECT COUNT(*) FROM Recepciones WHERE DATE(FechaRecepcion) = CURDATE()) AS IngresosHoy,
        (SELECT COUNT(*) FROM Clientes) AS TotalClientes;
END$$

DROP PROCEDURE IF EXISTS uspDashboardRecientes$$
CREATE PROCEDURE uspDashboardRecientes()
BEGIN
    SELECT r.CodigoTicket,
           IF(c.TipoCliente = 'Empresa', c.razon_social,
              CONCAT_WS(' ', c.cliNombres, c.cliApellidos)) AS Cliente,
           CONCAT(t.cfgNombre, ' ', m.cfgNombre) AS Equipo,
           e.Serie,
           r.ID_ESTADO AS EstadoActual
    FROM Recepciones r
    JOIN Equipos e ON e.ID_EQUIPO = r.ID_EQUIPO
    JOIN Clientes c ON c.ID_CLIENTE = e.ID_CLIENTE
    JOIN Configuracion t ON t.ID_CONFIGURACION = e.ID_TIPO
    JOIN Configuracion m ON m.ID_CONFIGURACION = e.ID_MARCA
    ORDER BY r.ID_RECEPCION DESC
    LIMIT 5;
END$$

DROP PROCEDURE IF EXISTS uspDashboardAlertas$$
CREATE PROCEDURE uspDashboardAlertas()
BEGIN
    SELECT r.CodigoTicket,
           IF(c.TipoCliente = 'Empresa', c.razon_social,
              CONCAT_WS(' ', c.cliNombres, c.cliApellidos)) AS Cliente,
           TIMESTAMPDIFF(HOUR, r.FechaEstimada, NOW()) AS HorasRetraso
    FROM Recepciones r
    JOIN Equipos e ON e.ID_EQUIPO = r.ID_EQUIPO
    JOIN Clientes c ON c.ID_CLIENTE = e.ID_CLIENTE
    WHERE r.FechaEstimada IS NOT NULL
      AND r.FechaEstimada < NOW()
      AND r.ID_ESTADO <> 4
    ORDER BY r.FechaEstimada ASC
    LIMIT 10;
END$$

DROP PROCEDURE IF EXISTS uspObtenerConfiguracionSunat$$
CREATE PROCEDURE uspObtenerConfiguracionSunat()
BEGIN
    SELECT RUC, RazonSocial, NombreComercial, Direccion, Ubigeo, Distrito, Provincia,
           Departamento, UsuarioSOL, ClaveSOL, CertificadoPassword, CertificadoRuta,
           EntornoSUNAT
    FROM ConfiguracionSunat
    WHERE ID_CONFIGURACION_SUNAT = 1;
END$$

DROP PROCEDURE IF EXISTS uspActualizarConfiguracionSunat$$
CREATE PROCEDURE uspActualizarConfiguracionSunat(
    IN p_ruc CHAR(11),
    IN p_razon VARCHAR(200),
    IN p_nombreCom VARCHAR(200),
    IN p_dir VARCHAR(255),
    IN p_ubigeo CHAR(6),
    IN p_distrito VARCHAR(100),
    IN p_provincia VARCHAR(100),
    IN p_depto VARCHAR(100),
    IN p_usol VARCHAR(100),
    IN p_csol VARCHAR(100),
    IN p_certpass VARCHAR(100),
    IN p_entorno TINYINT,
    IN p_rutaCert VARCHAR(255)
)
BEGIN
    IF EXISTS (SELECT 1 FROM ConfiguracionSunat WHERE ID_CONFIGURACION_SUNAT = 1) THEN
        UPDATE ConfiguracionSunat
        SET RUC = p_ruc,
            RazonSocial = p_razon,
            NombreComercial = p_nombreCom,
            Direccion = p_dir,
            Ubigeo = p_ubigeo,
            Distrito = p_distrito,
            Provincia = p_provincia,
            Departamento = p_depto,
            UsuarioSOL = p_usol,
            ClaveSOL = p_csol,
            CertificadoPassword = p_certpass,
            EntornoSUNAT = p_entorno,
            CertificadoRuta = COALESCE(p_rutaCert, CertificadoRuta),
            ActualizadoEn = NOW()
        WHERE ID_CONFIGURACION_SUNAT = 1;
    ELSE
        INSERT INTO ConfiguracionSunat
            (ID_CONFIGURACION_SUNAT, RUC, RazonSocial, NombreComercial, Direccion,
             Ubigeo, Distrito, Provincia, Departamento, UsuarioSOL, ClaveSOL,
             CertificadoPassword, EntornoSUNAT, CertificadoRuta)
        VALUES
            (1, p_ruc, p_razon, p_nombreCom, p_dir, p_ubigeo, p_distrito, p_provincia,
             p_depto, p_usol, p_csol, p_certpass, p_entorno, p_rutaCert);
    END IF;
END$$

DELIMITER ;
