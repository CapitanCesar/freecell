package com.example.demo; // Paquete raíz de la aplicación

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * La anotación @SpringBootApplication combina tres funciones clave de Spring:
 * 1. @Configuration: Permite registrar componentes en el contexto de Spring.
 * 2. @EnableAutoConfiguration: Configura Tomcat y Thymeleaf automáticamente.
 * 3. @ComponentScan: Busca clases anotadas con @Controller en este paquete y sus subpaquetes.
 */
@SpringBootApplication
public class FreecellApplication {

    /**
     * Método principal que ejecuta la JVM (Java Virtual Machine).
     */
    public static void main(String[] args) {
        // Enciende Spring Boot y despliega la aplicación web en http://localhost:8080
        SpringApplication.run(FreecellApplication.class, args);
    }

}