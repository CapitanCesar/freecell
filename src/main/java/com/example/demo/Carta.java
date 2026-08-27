package com.example.demo;

/**
 * Clase que representa una carta individual en el juego de Freecell.
 */
public class Carta {
    private String palo;    // Corazones, Diamantes, Tréboles, Picas
    private String valor;   // A, 2, 3, 4, 5, 6, 7, 8, 9, 10, J, Q, K
    private String simbolo; // ♥, ♦, ♣, ♠
    private String color;   // rojo, negro

    // Constructor para inicializar una carta
    public Carta(String palo, String valor, String simbolo, String color) {
        this.palo = palo;
        this.valor = valor;
        this.simbolo = simbolo;
        this.color = color;
    }

    // Métodos Getter para que Thymeleaf pueda leer las propiedades desde la vista HTML
    public String getPalo() {
        return palo;
    }

    public String getValor() {
        return valor;
    }

    public String getSimbolo() {
        return simbolo;
    }

    public String getColor() {
        return color;
    }
}