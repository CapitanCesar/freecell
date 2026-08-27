package com.example.demo;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Random;

@Controller
public class HomeController {

    /**
     * Muestra la pantalla inicial de configuración
     */
    @GetMapping("/")
    public String inicio() {
        return "index";
    }

    /**
     * Procesa la semilla y carga el tablero de juego
     */
    @GetMapping("/juego")
    public String jugar(@RequestParam(name = "semilla", required = false) Long semilla, Model model) {
        // Si no se introduce semilla, generamos una aleatoria basada en el tiempo actual
        if (semilla == null) {
            semilla = System.currentTimeMillis() % 100000;
        }

        // 1. Crear mazo
        List<Carta> mazo = crearMazoInicial();

        // 2. Mezclar el mazo usando la SEMILLA (garantiza la misma mezcla con la misma semilla)
        Random random = new Random(semilla);
        Collections.shuffle(mazo, random);

        // 3. Repartir en 8 columnas
        List<List<Carta>> columnas = repartirEn8Columnas(mazo);

        // 4. Enviar datos a la vista
        model.addAttribute("columnas", columnas);
        model.addAttribute("semilla", semilla);

        return "game";
    }

    private List<Carta> crearMazoInicial() {
        List<Carta> mazo = new ArrayList<>();
        String[] palos = {"Corazones", "Diamantes", "Tréboles", "Picas"};
        String[] simbolos = {"♥", "♦", "♣", "♠"};
        String[] colores = {"rojo", "rojo", "negro", "negro"};
        String[] valores = {"A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"};

        for (int i = 0; i < palos.length; i++) {
            for (String valor : valores) {
                mazo.add(new Carta(palos[i], valor, simbolos[i], colores[i]));
            }
        }
        return mazo;
    }

    private List<List<Carta>> repartirEn8Columnas(List<Carta> mazo) {
        List<List<Carta>> columnas = new ArrayList<>();
        for (int i = 0; i < 8; i++) {
            columnas.add(new ArrayList<>());
        }
        for (int i = 0; i < mazo.size(); i++) {
            columnas.get(i % 8).add(mazo.get(i));
        }
        return columnas;
    }
}