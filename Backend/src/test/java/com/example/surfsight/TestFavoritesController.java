package com.example.surfsight;

import com.example.surfsight.controllers.FavoriteController;
import com.example.surfsight.entities.AppUser;
import com.example.surfsight.entities.Favorite;
import com.example.surfsight.repositories.FavoriteRepository;
import com.example.surfsight.repositories.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentMatchers;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.MediaType;
import org.springframework.http.converter.json.MappingJackson2HttpMessageConverter;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;

import static org.hamcrest.Matchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class FavoriteControllerTest {

    private MockMvc mvc;
    private FavoriteRepository favorites;
    private UserRepository users;
    private ObjectMapper mapper;

    private AppUser user;
    private Favorite fav;

    @BeforeEach
    void setup() {
        favorites = mock(FavoriteRepository.class);
        users = mock(UserRepository.class);
        mapper = new ObjectMapper();

        FavoriteController controller = new FavoriteController(favorites, users);
        mvc = MockMvcBuilders.standaloneSetup(controller)
                .setMessageConverters(new MappingJackson2HttpMessageConverter()).build();

        user = new AppUser();
        user.setId(1L);
        user.setEmail("user@example.com");
        user.setDisplayName("Test User");

        fav = new Favorite();
        fav.setId(10L);
        fav.setUser(user);
        fav.setBeachName("Cocoa Beach");
        fav.setLatitude(28.32);
        fav.setLongitude(-80.56);
        fav.setCreatedAt(OffsetDateTime.now());
    }

    @Test
    void add_returns200_andFavoriteDto_onSuccess() throws Exception {
        when(users.findById(1L)).thenReturn(Optional.of(user));
        when(favorites.existsByUserIdAndLatitudeAndLongitude(1L, 28.32, -80.56)).thenReturn(false);
        when(favorites.save(ArgumentMatchers.any(Favorite.class))).thenAnswer(inv -> {
            Favorite f = inv.getArgument(0);
            f.setId(10L);
            f.setCreatedAt(OffsetDateTime.now());
            return f;
        });

        var body = mapper
                .writeValueAsString(new FavoriteController.CreateFavoriteRequest(1L, "Cocoa Beach", 28.32, -80.56));

        mvc.perform(post("/api/favorites").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isOk()).andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.id", is(10))).andExpect(jsonPath("$.userId", is(1)))
                .andExpect(jsonPath("$.beachName", is("Cocoa Beach"))).andExpect(jsonPath("$.latitude", is(28.32)))
                .andExpect(jsonPath("$.longitude", is(-80.56))).andExpect(jsonPath("$.createdAt").exists());
    }

    @Test
    void add_returns400_whenRequiredFieldsMissing() throws Exception {
        // beachName only -> missing userId/lat/lon
        String badBody = "{\"beachName\":\"Cocoa Beach\"}";
        mvc.perform(post("/api/favorites").contentType(MediaType.APPLICATION_JSON).content(badBody))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error", containsString("userId, beachName, latitude, longitude are required")));
    }

    @Test
    void add_returns409_whenDuplicateCoordinates() throws Exception {
        when(users.findById(1L)).thenReturn(Optional.of(user));
        when(favorites.existsByUserIdAndLatitudeAndLongitude(1L, 28.32, -80.56)).thenReturn(true);

        var body = mapper
                .writeValueAsString(new FavoriteController.CreateFavoriteRequest(1L, "Cocoa Beach", 28.32, -80.56));

        mvc.perform(post("/api/favorites").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.error", containsString("favorite already exists")));
    }

    @Test
    void update_returns200_andUpdatedDto_onSuccess() throws Exception {
        when(favorites.findById(10L)).thenReturn(Optional.of(fav));
        when(favorites.save(ArgumentMatchers.any(Favorite.class))).thenAnswer(inv -> inv.getArgument(0));

        var body = mapper
                .writeValueAsString(new FavoriteController.UpdateFavoriteRequest("Updated Beach", 28.50, -80.60));

        mvc.perform(put("/api/favorites/10").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isOk()).andExpect(jsonPath("$.id", is(10)))
                .andExpect(jsonPath("$.beachName", is("Updated Beach"))).andExpect(jsonPath("$.latitude", is(28.50)))
                .andExpect(jsonPath("$.longitude", is(-80.60)));
    }

    @Test
    void update_returns409_onDataIntegrityViolation() throws Exception {
        when(favorites.findById(10L)).thenReturn(Optional.of(fav));
        when(favorites.save(ArgumentMatchers.any(Favorite.class)))
                .thenThrow(new DataIntegrityViolationException("dup"));

        var body = mapper.writeValueAsString(new FavoriteController.UpdateFavoriteRequest(null, 28.50, -80.60));

        mvc.perform(put("/api/favorites/10").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isConflict()).andExpect(jsonPath("$.error", containsString("already exists")));
    }

    @Test
    void delete_returns204_whenExists() throws Exception {
        when(favorites.existsById(10L)).thenReturn(true);
        doNothing().when(favorites).deleteById(10L);

        mvc.perform(delete("/api/favorites/10")).andExpect(status().isNoContent());
    }

    @Test
    void delete_returns404_whenNotFound() throws Exception {
        when(favorites.existsById(999L)).thenReturn(false);

        mvc.perform(delete("/api/favorites/999")).andExpect(status().isNotFound());
    }

    @Test
    void deleteByCoords_returns204() throws Exception {
        doNothing().when(favorites).deleteByUserIdAndLatitudeAndLongitude(1L, 28.32, -80.56);

        mvc.perform(
                delete("/api/favorites").param("userId", "1").param("latitude", "28.32").param("longitude", "-80.56"))
                .andExpect(status().isNoContent());
    }

    @Test
    void listByUser_returns404_whenUserMissing() throws Exception {
        when(users.findById(999L)).thenReturn(Optional.empty());

        mvc.perform(get("/api/favorites/by-user/999")).andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error", is("user not found")));
    }

    @Test
    void listByUser_returns200_withArray() throws Exception {
        when(users.findById(1L)).thenReturn(Optional.of(user));
        when(favorites.findByUserId(1L)).thenReturn(List.of(fav));

        mvc.perform(get("/api/favorites/by-user/1")).andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$", hasSize(1))).andExpect(jsonPath("$[0].id", is(10)))
                .andExpect(jsonPath("$[0].userId", is(1))).andExpect(jsonPath("$[0].beachName", is("Cocoa Beach")))
                .andExpect(jsonPath("$[0].latitude", is(28.32))).andExpect(jsonPath("$[0].longitude", is(-80.56)))
                .andExpect(jsonPath("$[0].createdAt").exists());
    }
}