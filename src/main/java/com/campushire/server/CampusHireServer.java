package com.campushire.server;

import com.campushire.model.AssessmentStatus;
import com.campushire.model.Candidate;
import com.campushire.model.CandidateDraft;
import com.campushire.model.DashboardStats;
import com.campushire.model.EligibilityReport;
import com.campushire.service.CandidateService;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;
import java.util.concurrent.Executors;
import java.util.stream.Collectors;

public final class CampusHireServer {
    private final CandidateService candidateService;
    private HttpServer server;

    public CampusHireServer(CandidateService candidateService) {
        this.candidateService = candidateService;
    }

    public void start(int port) throws IOException {
        server = HttpServer.create(new InetSocketAddress(port), 0);
        server.createContext("/api", this::handleApi);
        server.createContext("/", this::handleStaticAsset);
        server.setExecutor(Executors.newFixedThreadPool(8));
        server.start();
        System.out.println("CampusHire is running at http://localhost:" + port);
    }

    public void stop(int delaySeconds) {
        if (server != null) {
            server.stop(delaySeconds);
        }
    }

    private void handleApi(HttpExchange exchange) throws IOException {
        addCommonHeaders(exchange);
        if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
            send(exchange, 204, "");
            return;
        }

        try {
            String method = exchange.getRequestMethod();
            String path = exchange.getRequestURI().getPath();

            if ("GET".equals(method) && "/api/health".equals(path)) {
                sendJson(exchange, 200, "{\"status\":\"UP\",\"service\":\"CampusHire\"}");
            } else if ("GET".equals(method) && "/api/dashboard".equals(path)) {
                sendJson(exchange, 200, dashboardToJson(candidateService.dashboard()));
            } else if ("GET".equals(method) && "/api/candidates".equals(path)) {
                handleCandidateSearch(exchange);
            } else if ("POST".equals(method) && "/api/candidates".equals(path)) {
                handleCandidateCreate(exchange);
            } else if ("GET".equals(method) && path.matches("/api/candidates/\\d+")) {
                int id = idFrom(path);
                Candidate candidate = candidateService.findById(id)
                        .orElseThrow(() -> new IllegalArgumentException("Candidate not found: " + id));
                sendJson(exchange, 200, candidateToJson(candidate));
            } else if ("GET".equals(method) && path.matches("/api/candidates/\\d+/eligibility")) {
                int id = idFrom(path);
                Candidate candidate = candidateService.findById(id)
                        .orElseThrow(() -> new IllegalArgumentException("Candidate not found: " + id));
                sendJson(exchange, 200, eligibilityToJson(candidateService.eligibilityService().evaluate(candidate)));
            } else if ("PATCH".equals(method) && path.matches("/api/candidates/\\d+/status")) {
                handleStatusUpdate(exchange, path);
            } else if ("DELETE".equals(method) && path.matches("/api/candidates/\\d+")) {
                int id = idFrom(path);
                if (!candidateService.delete(id)) {
                    sendJson(exchange, 404, errorJson("Candidate not found: " + id));
                    return;
                }
                sendJson(exchange, 200, "{\"deleted\":true}");
            } else {
                sendJson(exchange, 404, errorJson("Route not found"));
            }
        } catch (IllegalArgumentException exception) {
            sendJson(exchange, 400, errorJson(exception.getMessage()));
        } catch (Exception exception) {
            sendJson(exchange, 500, errorJson("Unexpected server error"));
        }
    }

    private void handleCandidateSearch(HttpExchange exchange) throws IOException {
        QueryParameters query = QueryParameters.from(exchange.getRequestURI().getRawQuery());
        AssessmentStatus status = query.get("status") == null || query.get("status").isBlank()
                ? null
                : AssessmentStatus.from(query.get("status"));
        List<Candidate> candidates = candidateService.search(query.get("q"), status);
        sendJson(exchange, 200, candidatesToJson(candidates));
    }

    private void handleCandidateCreate(HttpExchange exchange) throws IOException {
        Map<String, Object> payload = Json.parseObject(readBody(exchange));
        CandidateDraft draft = new CandidateDraft(
                Json.stringValue(payload, "name"),
                Json.stringValue(payload, "email"),
                Json.stringValue(payload, "college"),
                Json.stringValue(payload, "branch"),
                Json.doubleValue(payload, "cgpa"),
                Json.intValue(payload, "graduationYear"),
                Json.stringList(payload, "skills"),
                Json.booleanValue(payload, "systemReady")
        );
        Candidate candidate = candidateService.register(draft);
        sendJson(exchange, 201, candidateToJson(candidate));
    }

    private void handleStatusUpdate(HttpExchange exchange, String path) throws IOException {
        int id = idFrom(path);
        Map<String, Object> payload = Json.parseObject(readBody(exchange));
        AssessmentStatus status = AssessmentStatus.from(Json.stringValue(payload, "status"));
        Candidate updated = candidateService.updateStatus(id, status);
        sendJson(exchange, 200, candidateToJson(updated));
    }

    private void handleStaticAsset(HttpExchange exchange) throws IOException {
        addCommonHeaders(exchange);
        String requestPath = exchange.getRequestURI().getPath();
        if ("/".equals(requestPath)) {
            requestPath = "/index.html";
        }

        Path basePath = Path.of("frontend").toAbsolutePath().normalize();
        Path filePath = basePath.resolve(requestPath.substring(1)).normalize();
        if (!filePath.startsWith(basePath) || !Files.exists(filePath) || Files.isDirectory(filePath)) {
            send(exchange, 404, "Not found");
            return;
        }

        byte[] content = Files.readAllBytes(filePath);
        exchange.getResponseHeaders().set("Content-Type", contentType(filePath));
        exchange.sendResponseHeaders(200, content.length);
        try (OutputStream stream = exchange.getResponseBody()) {
            stream.write(content);
        }
    }

    private String candidatesToJson(List<Candidate> candidates) {
        return candidates.stream()
                .map(this::candidateToJson)
                .collect(Collectors.joining(",", "[", "]"));
    }

    private String candidateToJson(Candidate candidate) {
        EligibilityReport report = candidateService.eligibilityService().evaluate(candidate);
        return "{"
                + "\"id\":" + candidate.id() + ","
                + "\"name\":" + Json.quote(candidate.name()) + ","
                + "\"email\":" + Json.quote(candidate.email()) + ","
                + "\"college\":" + Json.quote(candidate.college()) + ","
                + "\"branch\":" + Json.quote(candidate.branch()) + ","
                + "\"cgpa\":" + candidate.cgpa() + ","
                + "\"graduationYear\":" + candidate.graduationYear() + ","
                + "\"skills\":" + Json.stringArray(candidate.skills()) + ","
                + "\"systemReady\":" + candidate.systemReady() + ","
                + "\"status\":" + Json.quote(candidate.status().name()) + ","
                + "\"statusLabel\":" + Json.quote(candidate.status().label()) + ","
                + "\"eligibility\":" + eligibilityToJson(report)
                + "}";
    }

    private String eligibilityToJson(EligibilityReport report) {
        return "{"
                + "\"javaTrackReady\":" + report.javaTrackReady() + ","
                + "\"missingSkills\":" + Json.stringArray(report.missingSkills()) + ","
                + "\"blockers\":" + Json.stringArray(report.blockers()) + ","
                + "\"recommendation\":" + Json.quote(report.recommendation())
                + "}";
    }

    private String dashboardToJson(DashboardStats stats) {
        String statusCounts = stats.statusCounts().entrySet().stream()
                .map(entry -> Json.quote(entry.getKey().name()) + ":" + entry.getValue())
                .collect(Collectors.joining(",", "{", "}"));
        return "{"
                + "\"totalCandidates\":" + stats.totalCandidates() + ","
                + "\"javaTrackReady\":" + stats.javaTrackReady() + ","
                + "\"setupPending\":" + stats.setupPending() + ","
                + "\"averageCgpa\":" + stats.averageCgpa() + ","
                + "\"statusCounts\":" + statusCounts
                + "}";
    }

    private String errorJson(String message) {
        return "{\"error\":" + Json.quote(message) + "}";
    }

    private String readBody(HttpExchange exchange) throws IOException {
        try (InputStream stream = exchange.getRequestBody()) {
            return new String(stream.readAllBytes(), StandardCharsets.UTF_8);
        }
    }

    private int idFrom(String path) {
        String[] parts = path.split("/");
        for (String part : parts) {
            if (part.matches("\\d+")) {
                return Integer.parseInt(part);
            }
        }
        throw new IllegalArgumentException("Candidate id is required");
    }

    private void sendJson(HttpExchange exchange, int statusCode, String body) throws IOException {
        exchange.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
        send(exchange, statusCode, body);
    }

    private void send(HttpExchange exchange, int statusCode, String body) throws IOException {
        byte[] content = body.getBytes(StandardCharsets.UTF_8);
        exchange.sendResponseHeaders(statusCode, content.length);
        try (OutputStream stream = exchange.getResponseBody()) {
            stream.write(content);
        }
    }

    private void addCommonHeaders(HttpExchange exchange) {
        exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
        exchange.getResponseHeaders().set("Access-Control-Allow-Methods", "GET,POST,PATCH,DELETE,OPTIONS");
        exchange.getResponseHeaders().set("Access-Control-Allow-Headers", "Content-Type");
    }

    private String contentType(Path filePath) {
        String name = filePath.getFileName().toString().toLowerCase();
        if (name.endsWith(".html")) {
            return "text/html; charset=utf-8";
        }
        if (name.endsWith(".css")) {
            return "text/css; charset=utf-8";
        }
        if (name.endsWith(".js")) {
            return "text/javascript; charset=utf-8";
        }
        if (name.endsWith(".svg")) {
            return "image/svg+xml";
        }
        return "application/octet-stream";
    }
}

