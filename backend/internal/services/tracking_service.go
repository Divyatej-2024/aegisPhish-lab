package services

import (
    "github.com/aegisPhish/backend/internal/models"
    "github.com/aegisPhish/backend/internal/repositories"
    "gorm.io/datatypes"
)

type TrackingService struct {
    trackingRepo *repositories.TrackingEventRepository
}

func NewTrackingService(trackingRepo *repositories.TrackingEventRepository) *TrackingService {
    return &TrackingService{trackingRepo: trackingRepo}
}

type TrackEventRequest struct {
    CampaignID       string                 `json:"campaign_id" binding:"required,uuid"`
    CampaignTargetID string                 `json:"campaign_target_id" binding:"required,uuid"`
    UserID           string                 `json:"user_id" binding:"required,uuid"`
    EventType        string                 `json:"event_type" binding:"required,oneof=open click submit"`
    IPAddress        string                 `json:"ip_address,omitempty"`
    UserAgent        string                 `json:"user_agent,omitempty"`
    DeviceInfo       map[string]interface{} `json:"device_info"`
}

func (s *TrackingService) TrackEvent(req *TrackEventRequest) (*models.TrackingEvent, error) {
    event := &models.TrackingEvent{
        CampaignID:       req.CampaignID,
        CampaignTargetID: req.CampaignTargetID,
        UserID:           req.UserID,
        EventType:        req.EventType,
        IPAddress:        "0.0.0.0", // Do not record participant IP addresses.
        UserAgent:        "training", // No user-agent data retained.
        DeviceInfo:       datatypes.NewJSONType(map[string]any{}), // No device fingerprint data retained.
    }
    if err := s.trackingRepo.Create(event); err != nil {
        return nil, err
    }
    return event, nil
}
