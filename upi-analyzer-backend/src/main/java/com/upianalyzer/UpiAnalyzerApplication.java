package com.upianalyzer;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class UpiAnalyzerApplication {

    public static void main(String[] args) {
        SpringApplication.run(UpiAnalyzerApplication.class, args);
    }

}
