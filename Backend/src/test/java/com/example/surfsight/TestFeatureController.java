package com.example.surfsight;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultHandlers.print;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.example.surfsight.features.FeaturedSpotsController;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.http.converter.json.MappingJackson2HttpMessageConverter;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

class FeaturedSpotsControllerTest {

  @Test
  void returnsFeaturedList_withExpectedShape() throws Exception {
    FeaturedSpotsController controller = new FeaturedSpotsController();
    MockMvc mvc = MockMvcBuilders.standaloneSetup(controller)
      .setMessageConverters(new MappingJackson2HttpMessageConverter())
      .build();
    mvc
      .perform(get("/api/featuredSpots/featured"))
      .andDo(print())
      .andExpect(status().isOk())
      .andExpect(
        content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON)
      )
      .andExpect(jsonPath("$").isArray())
      .andExpect(jsonPath("$.length()", greaterThan(0)));
  }
}
