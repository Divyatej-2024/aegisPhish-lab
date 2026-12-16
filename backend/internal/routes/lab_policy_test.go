package routes

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/gin-gonic/gin"
)

func TestCampaignAndTrackingEndpointsAreDisabled(t *testing.T) {
	gin.SetMode(gin.TestMode)
	router := gin.New()
	// Nil handlers prove the lab guard stops requests before any data access.
	SetupRoutes(router, nil, nil, nil, nil, nil, nil, nil, "synthetic-test-secret", nil)
	cases := []struct{ method, path string }{
		{"POST", "/api/campaigns"}, {"GET", "/api/campaigns"},
		{"GET", "/api/campaigns/example"}, {"PUT", "/api/campaigns/example"},
		{"DELETE", "/api/campaigns/example"}, {"GET", "/api/campaigns/example/stats"},
		{"POST", "/api/tracking"},
	}
	for _, tc := range cases {
		t.Run(tc.method+" "+tc.path, func(t *testing.T) {
			r := httptest.NewRequest(tc.method, tc.path, nil)
			w := httptest.NewRecorder()
			router.ServeHTTP(w, r)
			if w.Code != http.StatusForbidden {
				t.Fatalf("expected 403, got %d", w.Code)
			}
		})
	}
}
