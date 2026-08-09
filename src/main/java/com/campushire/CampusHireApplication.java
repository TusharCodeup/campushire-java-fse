package com.campushire;

import com.campushire.repository.CandidateRepository;
import com.campushire.server.CampusHireServer;
import com.campushire.service.CandidateService;
import com.campushire.service.EligibilityService;

public final class CampusHireApplication {
    private CampusHireApplication() {
    }

    public static void main(String[] args) throws Exception {
        int port = args.length > 0 ? Integer.parseInt(args[0]) : 8080;
        CandidateService candidateService = new CandidateService(
                new CandidateRepository(),
                new EligibilityService()
        );
        candidateService.seedDemoData();

        CampusHireServer server = new CampusHireServer(candidateService);
        server.start(port);
    }
}

