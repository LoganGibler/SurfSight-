package com.example.surfsight.common;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.reactive.function.client.WebClient;

@Configuration
public class HttpClientConfig {

    @Bean
    @Qualifier("marineWebClient")
    WebClient marineWebClient(WebClient.Builder b) {
        return b.baseUrl("https://marine-api.open-meteo.com/v1").build();
    }

    @Bean
    @Qualifier("weatherWebClient")
    WebClient weatherWebClient(WebClient.Builder b) {
        return b.baseUrl("https://api.open-meteo.com/v1").build();
    }

}