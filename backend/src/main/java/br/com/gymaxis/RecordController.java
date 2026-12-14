package br.com.gymaxis;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/records/{area}")
class RecordController {
    private static final Map<String, List<String>> FIELDS = Map.of(
        "students", List.of("name", "plan", "status"),
        "attendance", List.of("student", "date", "activity"),
        "classes", List.of("name", "date", "time", "instructor"),
        "activities", List.of("name", "description"),
        "payments", List.of("student", "amount", "date", "status"),
        "plans", List.of("name", "amount", "duration"),
        "access", List.of("student", "date", "time", "result")
    );

    private final JdbcTemplate jdbc;
    private final ObjectMapper json;

    RecordController(JdbcTemplate jdbc, ObjectMapper json) {
        this.jdbc = jdbc;
        this.json = json;
    }

    @GetMapping
    List<ObjectNode> list(@PathVariable String area) {
        fields(area);
        return jdbc.query(
            "SELECT id, payload FROM gym_record WHERE area = ? ORDER BY created_at DESC, id",
            (row, index) -> read(row.getObject("id", UUID.class), row.getString("payload")),
            area
        );
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    ObjectNode create(@PathVariable String area, @RequestBody ObjectNode body) {
        ObjectNode record = validate(area, body);
        UUID id = UUID.randomUUID();
        jdbc.update("INSERT INTO gym_record (id, area, payload) VALUES (?, ?, ?)",
            id, area, record.toString());
        return record.put("id", id.toString());
    }

    @PutMapping("/{id}")
    ObjectNode update(@PathVariable String area, @PathVariable UUID id, @RequestBody ObjectNode body) {
        ObjectNode record = validate(area, body);
        requireMatch(jdbc.update("UPDATE gym_record SET payload = ? WHERE id = ? AND area = ?",
            record.toString(), id, area));
        return record.put("id", id.toString());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable String area, @PathVariable UUID id) {
        fields(area);
        requireMatch(jdbc.update("DELETE FROM gym_record WHERE id = ? AND area = ?", id, area));
    }

    private static List<String> fields(String area) {
        List<String> fields = FIELDS.get(area);
        if (fields == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Módulo desconhecido.");
        }
        return fields;
    }

    private ObjectNode validate(String area, ObjectNode body) {
        ObjectNode record = json.createObjectNode();
        for (String field : fields(area)) {
            var value = body.path(field);
            if (!value.isTextual() || value.asText().isBlank() || value.asText().length() > 240) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Campo inválido: " + field);
            }
            record.put(field, value.asText().strip());
        }
        return record;
    }

    private ObjectNode read(UUID id, String payload) {
        try {
            return ((ObjectNode) json.readTree(payload)).put("id", id.toString());
        } catch (JsonProcessingException exception) {
            throw new IllegalStateException("Registro armazenado inválido", exception);
        }
    }

    private static void requireMatch(int affected) {
        if (affected == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Registro não encontrado.");
        }
    }
}