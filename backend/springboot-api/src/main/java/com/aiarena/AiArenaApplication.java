package com.aiarena;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class AiArenaApplication {

    public static void main(String[] args) {
        SpringApplication.run(AiArenaApplication.class, args);
    }
}
