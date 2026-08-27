package com.example.demo;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@Controller
public class HomeController {

    @GetMapping("/")
    public String inicio(Model model) {
        // 1. Crear el mazo de 52 cartas
        List<Carta> mazo = crearMazoInicial();

        // 2. Mezclar el mazo aleatoriamente (Shuffle)
        Collections.shuffle(mazo);

        // 3. Repartir el mazo mezclado en 8 columnas
        List<List<Carta>> columnas = repartirEn8Columnas(mazo);

        // 4. Enviar las columnas al modelo para la vista HTML
        model.addAttribute("columnas", columnas);

        return "index";
    }

    /**
     * Genera las 52 cartas combinando palos y valores.
     */
    private List<Carta> crearMazoInicial() {
        List<Carta> mazo = new ArrayList<>();
        
        String[] palos = {"Corazones", "Diamantes", "Tréboles", "Picas"};
        String[] simbolos = {"♥", "♦", "♣", "♠"};
        String[] colores = {"rojo", "rojo", "negro", "negro"}; // Corazones y Diamantes son rojos
        String[] valores = {"A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"};

        for (int i = 0; i < palos.length; i++) {
            for (String valor : valores) {
                mazo.add(new Carta(palos[i], valor, simbolos[i], colores[i]));
            }
        }
        return mazo;
    }

    /**
     * Distribuye las cartas del mazo alternadamente en 8 listas (columnas).
     */
    private List<List<Carta>> repartirEn8Columnas(List<Carta> mazo) {
        List<List<Carta>> columnas = new ArrayList<>();
        
        // Inicializamos las 8 columnas vacías
        for (int i = 0; i < 8; i++) {
            columnas.add(new ArrayList<>());
        }

        // Repartimos una a una cada carta en la columna correspondiente
        for (int i = 0; i < mazo.size(); i++) {
            int indiceColumna = i % 8; // La operación módulo % nos da un número del 0 al 7
            columnas.get(indiceColumna).add(mazo.get(i));
        }

        return columnas;
    }
}