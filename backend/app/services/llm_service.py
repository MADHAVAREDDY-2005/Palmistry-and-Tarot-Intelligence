import os
import json
import logging
from typing import Dict, Any, List, Optional
from google import genai
from google.genai import types

logger = logging.getLogger(__name__)

def get_llm_client():
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key or api_key.startswith("your_"):
        return None
    return genai.Client(api_key=api_key)

INSIGHT_CATEGORIES = [
    "Personality",
    "Relationships",
    "Career",
    "Finance",
    "Health & Wellness",
    "Personal Growth",
    "Life Opportunities"
]

def synthesize_tarot_reading(drawn_cards: List[Dict[str, Any]], spread_name: str, spread_description: str) -> Dict[str, Any]:
    client = get_llm_client()
    if not client:
        return _mock_tarot_synthesis(drawn_cards, spread_name)

    prompt = f"You are a master Tarot reader. Synthesize a {spread_name} reading ({spread_description}).\n\n"
    prompt += "Cards Drawn:\n"
    for i, card_info in enumerate(drawn_cards):
        prompt += f"{i+1}. Position: {card_info['position_name']} - Card: {card_info['card']['name']} {'(Reversed)' if card_info['is_reversed'] else ''}\n"
    
    prompt += f"\nGenerate a cohesive, profound reading. Provide an overall narrative, and then provide a short 1-2 sentence insight for each of these categories: {', '.join(INSIGHT_CATEGORIES)}.\n"
    prompt += """
    Return the response as JSON in exactly this format, without any markdown blocks around it:
    {
      "report": "Overall profound narrative...",
      "insights": {
        "Personality": "...",
        "Relationships": "...",
        "Career": "...",
        "Finance": "...",
        "Health & Wellness": "...",
        "Personal Growth": "...",
        "Life Opportunities": "..."
      }
    }
    """
    
    try:
        response = client.models.generate_content(
            model='gemini-3.5-flash',
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
            )
        )
        return json.loads(response.text)
    except Exception as e:
        logger.error(f"Error calling LLM for Tarot: {e}")
        return _mock_tarot_synthesis(drawn_cards, spread_name)

def synthesize_palm_reading(features: Dict[str, Any]) -> Dict[str, Any]:
    client = get_llm_client()
    if not client:
        return _mock_palm_synthesis(features)
        
    prompt = "You are a master Palm reader. Synthesize a palm reading based on the following structural features and line analyses.\n\n"
    prompt += "Features:\n"
    for k, v in features.items():
        if isinstance(v, dict):
            prompt += f"- {k}: {v.get('description', '')}\n"
        else:
            prompt += f"- {k}: {v}\n"
            
    prompt += f"\nGenerate a cohesive, profound reading. Provide an overall narrative, and then provide a short 1-2 sentence insight for each of these categories: {', '.join(INSIGHT_CATEGORIES)}.\n"
    prompt += """
    Return the response as JSON in exactly this format, without any markdown blocks around it:
    {
      "report": "Overall profound narrative...",
      "insights": {
        "Personality": "...",
        "Relationships": "...",
        "Career": "...",
        "Finance": "...",
        "Health & Wellness": "...",
        "Personal Growth": "...",
        "Life Opportunities": "..."
      }
    }
    """

    try:
        response = client.models.generate_content(
            model='gemini-3.5-flash',
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
            )
        )
        return json.loads(response.text)
    except Exception as e:
        logger.error(f"Error calling LLM for Palm: {e}")
        return _mock_palm_synthesis(features)

def _mock_tarot_synthesis(drawn_cards: List[Dict[str, Any]], spread_name: str) -> Dict[str, Any]:
    return {
        "report": f"A profound mock synthesis of the {spread_name} reading. (Configure GEMINI_API_KEY in .env for actual AI readings).",
        "insights": {k: f"Mock insight for {k} based on your cards." for k in INSIGHT_CATEGORIES}
    }

def _mock_palm_synthesis(features: Dict[str, Any]) -> Dict[str, Any]:
    return {
        "report": "A profound mock synthesis of your palm lines and structure. (Configure GEMINI_API_KEY in .env for actual AI readings).",
        "insights": {k: f"Mock insight for {k} based on your palm." for k in INSIGHT_CATEGORIES}
    }

def generate_personality_profile(user_info: Dict[str, Any], past_readings: List[Dict[str, Any]]) -> Dict[str, Any]:
    client = get_llm_client()
    if not client:
        return _mock_personality_profile(user_info)

    prompt = f"You are a master psychological and spiritual personality analyst. Generate a holistic, profound Personality Intelligence profile for user '{user_info.get('name', 'Seeker')}'.\n\n"
    prompt += f"User Demographics & Profile:\n"
    prompt += f"- Age Group: {user_info.get('age_group', 'Not specified')}\n"
    prompt += f"- Spiritual Interests: {', '.join(user_info.get('interests', []))}\n"
    prompt += f"- Spiritual Goals: {', '.join(user_info.get('spiritual_goals', []))}\n"
    
    if past_readings:
        prompt += "\nRecent Spiritual Reading History (Tarot & Palmistry):\n"
        for i, reading in enumerate(past_readings[:5]):
            if 'features' in reading: # Palmistry
                prompt += f"- Palm Scan ({reading.get('created_at', 'recent')}): {reading.get('report', 'Analyzed palm lines.')}\n"
            elif 'cards' in reading: # Tarot
                prompt += f"- Tarot Spread ({reading.get('created_at', 'recent')}): {reading.get('report', 'Drew cards for guidance.')}\n"
    else:
        prompt += "\nNo recent readings yet. Base the personality intelligence on their stated spiritual interests and goals.\n"

    prompt += """
    Synthesize this data into a profound, actionable 5-dimensional Personality Intelligence profile.
    Return the response as JSON in exactly this format, without any markdown blocks around it:
    {
      "personality_type": "The Intuitive Alchemist / Water-Air Dominant",
      "archetype_title": "The High Priestess of Vision",
      "overview": "A comprehensive 2-3 paragraph overview synthesizing their psychological nature, spiritual gifts, and core motivations...",
      "strengths": [
        "Empathic Resonance - Deep ability to sense underlying emotional currents in interpersonal dynamics.",
        "Strategic Foresight - Ability to connect disparate spiritual and logical concepts into unified plans.",
        "Resilient Adaptability - Thrives when transitioning between structured environments and open-ended creative tasks."
      ],
      "weaknesses": [
        "Over-Analysis in Isolation - Tendency to withdraw and over-intellectualize emotional challenges.",
        "Boundary Dissolution - Easily absorbing external stress and energetic burdens from others.",
        "Perfectionist Hesitation - Delaying vital decisions until complete spiritual certainty is achieved."
      ],
      "behavioral_insights": [
        "In relationships, seeks deep authenticity and struggles with superficial social protocols.",
        "When under stress, defaults to introspection and requires quiet solitude to restore energetic balance.",
        "In decision-making, balances intuitive gut-feelings with analytical scrutiny."
      ],
      "development_recommendations": [
        "Daily Grounding Practice: Spend 10 minutes connecting with physical elements or walking in nature to anchor high-frequency thoughts.",
        "Energetic Shielding: Practice setting firm personal boundaries when listening to others' challenges.",
        "Action Over Perfection: Commit to executing one creative or professional goal weekly without waiting for ideal timing."
      ]
    }
    """

    try:
        response = client.models.generate_content(
            model='gemini-3.5-flash',
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
            )
        )
        return json.loads(response.text)
    except Exception as e:
        logger.error(f"Error calling LLM for Personality Intelligence: {e}")
        return _mock_personality_profile(user_info)

def _mock_personality_profile(user_info: Dict[str, Any]) -> Dict[str, Any]:
    name = user_info.get("name", "Seeker")
    return {
        "personality_type": "The Intuitive Seeker / Ethereal Dominant",
        "archetype_title": f"The Visionary Guide ({name})",
        "overview": f"{name} demonstrates an innate sensitivity to symbolic patterns and spiritual harmony. Possessing a natural curiosity for esoteric wisdom, this personality archetype bridges practical reality with intuitive depth. They seek meaningful alignment between their inner values and their external path.",
        "strengths": [
            "Empathic Sensitivity - Deep emotional awareness and understanding of interpersonal energies.",
            "Holistic Vision - Ability to see the bigger spiritual picture behind everyday events.",
            "Dedicated Growth - A genuine, unwavering commitment to self-evolution and mindfulness."
        ],
        "weaknesses": [
            "Energetic Overload - Susceptible to feeling drained in chaotic or high-stress environments.",
            "Idealistic Hesitation - Occasionally struggling to initiate actions when conditions feel imperfect.",
            "Over-Absorption - Taking on the emotional weights and challenges of others as their own."
        ],
        "behavioral_insights": [
            "In communication, values honesty, vulnerability, and deep philosophical exploration over casual talk.",
            "Under pressure, seeks retreat and solitude to recharge and recalibrate personal energy.",
            "Approaches major decisions by searching for inner resonance rather than purely external validation."
        ],
        "development_recommendations": [
            "Establish Energetic Boundaries: Practice daily visualization to separate personal energy from external environments.",
            "Pragmatic Grounding: Translate spiritual intuitions into concrete, measurable weekly tasks.",
            "Embrace Imperfection: Allow creative and personal projects to evolve naturally without demanding instant perfection."
        ]
    }

def generate_life_trend_analysis(user_info: Dict[str, Any], past_readings: List[Dict[str, Any]], personality_profile: Optional[Dict[str, Any]]) -> Dict[str, Any]:
    client = get_llm_client()
    if not client:
        return _mock_life_trend_analysis(user_info)

    prompt = f"You are a master spiritual prognosticator and chronological life trend analyst. Generate a comprehensive Life Trend Analysis for user '{user_info.get('name', 'Seeker')}'.\n\n"
    prompt += f"User Profile: Age Group {user_info.get('age_group', 'Not specified')}, Interests: {', '.join(user_info.get('interests', []))}, Goals: {', '.join(user_info.get('spiritual_goals', []))}.\n"
    
    if personality_profile:
        prompt += f"Personality Archetype: {personality_profile.get('archetype_title', '')} ({personality_profile.get('personality_type', '')})\n"
        prompt += f"Core Strengths: {', '.join(personality_profile.get('strengths', [])[:2])}\n"
        
    if past_readings:
        prompt += "\nChronological Reading Trajectory (Tarot & Palmistry):\n"
        for r in past_readings[:5]:
            report_snip = r.get('report', 'Reading data')[:150]
            prompt += f"- [{r.get('created_at', 'Recent')}] {report_snip}...\n"
    else:
        prompt += "\nNo prior readings yet. Base trend projections on their stated spiritual profile and goals.\n"

    prompt += """
    Synthesize this data into a 5-dimensional chronological Life Trend forecast and energetic breakdown.
    Return the response as JSON in exactly this format, without any markdown blocks around it:
    {
      "life_path_analysis": "A detailed 2-paragraph assessment of their overarching karmic direction and current evolutionary trajectory...",
      "opportunity_identification": [
        "Career Expansion Window: An upcoming favorable alignment for initiating professional ventures or leadership roles.",
        "Relational Deepening: Highly fertile energetic period for resolving lingering interpersonal conflicts or meeting soul-aligned companions.",
        "Creative Awakening: Surge in imaginative energy best harnessed through artistic or innovative problem-solving."
      ],
      "challenge_forecasting": [
        "Energetic Dispersion Roadblock: Risk of scattering focus across too many simultaneous pursuits. Mitigation: Maintain a strict 2-goal weekly limit.",
        "Emotional Resistance Cycle: Potential resurfacing of old self-doubt patterns around mid-cycle. Mitigation: Ground in physical routines and breathwork.",
        "Communication Friction: Minor misunderstandings likely in professional collaborations. Mitigation: Prioritize over-clarifying written correspondence."
      ],
      "trend_monitoring": [
        {
          "area": "Career Momentum & Purpose",
          "current_score": 85,
          "trend_direction": "Rising",
          "change_percentage": "+15%"
        },
        {
          "area": "Intuitive & Spiritual Clarity",
          "current_score": 92,
          "trend_direction": "Rising",
          "change_percentage": "+22%"
        },
        {
          "area": "Emotional Resilience & Calm",
          "current_score": 74,
          "trend_direction": "Refining",
          "change_percentage": "-4%"
        },
        {
          "area": "Relational & Social Harmony",
          "current_score": 80,
          "trend_direction": "Stable",
          "change_percentage": "+5%"
        },
        {
          "area": "Vitality & Physical Grounding",
          "current_score": 78,
          "trend_direction": "Rising",
          "change_percentage": "+8%"
        }
      ],
      "growth_potential_assessment": "You are currently entering a high-leverage growth phase. Your internal readiness for breakthrough is at an all-time high, driven by your increasing spiritual clarity. To unlock this next evolutionary tier, you must release perfectionistic hesitation and commit fully to consistent external action."
    }
    """

    try:
        response = client.models.generate_content(
            model='gemini-3.5-flash',
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
            )
        )
        return json.loads(response.text)
    except Exception as e:
        logger.error(f"Error calling LLM for Life Trend Analysis: {e}")
        return _mock_life_trend_analysis(user_info)

def _mock_life_trend_analysis(user_info: Dict[str, Any]) -> Dict[str, Any]:
    name = user_info.get("name", "Seeker")
    return {
        "life_path_analysis": f"{name} is navigating an important phase of personal consolidation and upward karmic momentum. Your trajectory indicates a shifting emphasis from internal questioning to purposeful external expression. The alignment between your intuitive insights and practical endeavors is growing stronger, guiding you toward authentic leadership.",
        "opportunity_identification": [
            "Professional & Creative Catalyst: An upcoming window over the next 4-6 weeks favors initiating creative projects or taking on collaborative leadership.",
            "Spiritual Mentorship: Alignments suggest a high probability of connecting with a guide, teacher, or supportive community that accelerates your growth.",
            "Financial Clarification: Favorable energy for organizing resources and investing in personal skill development."
        ],
        "challenge_forecasting": [
            "Over-Commitment Fatigue: As new opportunities arise, there is a tendency to say yes to too many endeavors. Mitigation: Practice intentional discernment.",
            "Imposter Syndrome Resurgence: Stepping into bigger roles may briefly trigger self-doubt. Mitigation: Rely on your objective track record and spiritual grounding.",
            "Energetic Sensitivity: Increased absorption of ambient environmental stress. Mitigation: Maintain regular digital detoxes and nature walks."
        ],
        "trend_monitoring": [
            {
                "area": "Career Momentum & Purpose",
                "current_score": 88,
                "trend_direction": "Rising",
                "change_percentage": "+18%"
            },
            {
                "area": "Intuitive & Spiritual Clarity",
                "current_score": 94,
                "trend_direction": "Rising",
                "change_percentage": "+25%"
            },
            {
                "area": "Emotional Resilience & Calm",
                "current_score": 76,
                "trend_direction": "Refining",
                "change_percentage": "-2%"
            },
            {
                "area": "Relational & Social Harmony",
                "current_score": 82,
                "trend_direction": "Stable",
                "change_percentage": "+6%"
            },
            {
                "area": "Vitality & Physical Grounding",
                "current_score": 80,
                "trend_direction": "Rising",
                "change_percentage": "+10%"
            }
        ],
        "growth_potential_assessment": f"Your growth potential is currently evaluated as EXCEPTIONAL (Tier 1 Breakthrough Readiness). You have built a resilient spiritual foundation and cleared major internal blocks. The key to unlocking your next evolutionary leap is radical execution—translating your philosophical clarity into consistent, visible daily habits."
    }

def generate_recommendations(user_info: Dict[str, Any], past_readings: List[Dict[str, Any]], personality_doc: Optional[Dict[str, Any]], trend_doc: Optional[Dict[str, Any]], scoring_doc: Optional[Dict[str, Any]]) -> Dict[str, Any]:
    client = get_llm_client()
    if not client:
        return _mock_recommendations(user_info)

    name = user_info.get("name", "Seeker")
    prompt = f"You are a master spiritual advisor and action-oriented life coach. Generate a comprehensive holistic Recommendation Suite for '{name}'.\n\n"
    prompt += f"User Profile: Age Group {user_info.get('age_group', 'Not specified')}, Interests: {', '.join(user_info.get('interests', []))}, Goals: {', '.join(user_info.get('spiritual_goals', []))}.\n"
    
    if personality_doc:
        prompt += f"Personality Archetype: {personality_doc.get('archetype_title', '')}\n"
    if scoring_doc:
        prompt += f"Overall Insight Score: {scoring_doc.get('overall_insight_score', 85)}/100\n"

    prompt += """
    Synthesize their platform history into actionable, concrete weekly recommendations across 5 specific categories.
    Return the response as JSON in exactly this format, without markdown blocks:
    {
      "personal_growth_recommendations": [
        {
          "category": "Personal Growth",
          "title": "Establish Morning Grounding Routine",
          "description": "Your high intuitive energy requires intentional daily anchoring to prevent nervous system overload.",
          "action_step": "Spend 10 minutes each morning practicing box breathing before touching digital devices.",
          "priority": "High",
          "icon": "🌅"
        }
      ],
      "relationship_guidance": [
        {
          "category": "Relationship Guidance",
          "title": "Practice Energetic Discernment",
          "description": "As an empathic archetype, you tend to absorb ambient interpersonal tensions in collaborative settings.",
          "action_step": "Before entering difficult conversations, visualize a golden protective boundary around your aura.",
          "priority": "Medium",
          "icon": "🛡️"
        }
      ],
      "career_suggestions": [
        {
          "category": "Career Suggestions",
          "title": "Initiate Creative Leadership",
          "description": "Your upward career trajectory and high insight score indicate readiness for collaborative project ownership.",
          "action_step": "Draft and propose one innovative improvement initiative in your primary work domain this week.",
          "priority": "High",
          "icon": "🚀"
        }
      ],
      "goal_alignment_recommendations": [
        {
          "category": "Goal Alignment",
          "title": "Weekly Spiritual Milestone Mapping",
          "description": "Bridge the gap between your philosophical aspirations and concrete daily reality.",
          "action_step": "Write down 3 specific, measurable outcomes that move you toward your primary spiritual goal.",
          "priority": "Ongoing",
          "icon": "🎯"
        }
      ],
      "spiritual_development_insights": [
        {
          "category": "Spiritual Development",
          "title": "Third-Eye & Solar Plexus Integration",
          "description": "Aligning your intuitive insight (Third Eye) with personal power and execution (Solar Plexus).",
          "action_step": "Perform a 15-minute chakra alignment meditation focusing on golden and indigo light visualization.",
          "priority": "High",
          "icon": "🧘"
        }
      ],
      "daily_focus_mantra": "I trust the wisdom of my intuitive compass, ground my energy in purposeful daily action, and step boldly into my highest evolutionary path."
    }
    """

    try:
        response = client.models.generate_content(
            model='gemini-3.5-flash',
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
            )
        )
        return json.loads(response.text)
    except Exception as e:
        logger.error(f"Error calling LLM for Recommendations: {e}")
        return _mock_recommendations(user_info)

def _mock_recommendations(user_info: Dict[str, Any]) -> Dict[str, Any]:
    name = user_info.get("name", "Seeker")
    return {
        "personal_growth_recommendations": [
            {
                "category": "Personal Growth",
                "title": "Establish Morning Grounding Routine",
                "description": f"As {name} navigates an expanding spiritual awareness, intentional morning rituals prevent energetic dispersion.",
                "action_step": "Spend 10 minutes practicing box breathing and barefoot grounding before checking digital devices.",
                "priority": "High",
                "icon": "🌅"
            },
            {
                "category": "Personal Growth",
                "title": "Implement Evening Digital Detox",
                "description": "High sensitivity to symbolic and environmental stimulation requires adequate restorative downtime.",
                "action_step": "Disconnect from all screens 60 minutes prior to sleep, substituting with journaling or herbal tea.",
                "priority": "Medium",
                "icon": "🌙"
            }
        ],
        "relationship_guidance": [
            {
                "category": "Relationship Guidance",
                "title": "Practice Energetic Discernment",
                "description": "Your empathic tendencies can lead to taking on emotional responsibilities that belong to others.",
                "action_step": "During emotional conversations, silently repeat: 'I hold space with compassion, but I release what is not mine.'",
                "priority": "High",
                "icon": "🛡️"
            },
            {
                "category": "Relationship Guidance",
                "title": "Express Authentic Needs Clearly",
                "description": "Fostering deeper relational harmony begins with unapologetic vulnerability regarding personal boundaries.",
                "action_step": "Identify one boundary you have been hesitant to set and communicate it gently to a close companion.",
                "priority": "Medium",
                "icon": "💬"
            }
        ],
        "career_suggestions": [
            {
                "category": "Career Suggestions",
                "title": "Initiate Collaborative Leadership",
                "description": "Your upward trajectory in intuitive trust makes this a fertile period for guiding professional initiatives.",
                "action_step": "Volunteer to lead a brainstorming session or mentor a junior colleague in your field of expertise.",
                "priority": "High",
                "icon": "🚀"
            },
            {
                "category": "Career Suggestions",
                "title": "Align Work with Spiritual Values",
                "description": "Long-term professional fulfillment requires consistency between external output and inner ethics.",
                "action_step": "Audit your current work projects and dedicate 2 hours this week to an endeavor that excites your soul.",
                "priority": "Ongoing",
                "icon": "⚖️"
            }
        ],
        "goal_alignment_recommendations": [
            {
                "category": "Goal Alignment",
                "title": "Weekly Milestone Decomposition",
                "description": "Translating lofty spiritual aspirations into structured, measurable weekly achievements.",
                "action_step": "Break down your primary spiritual goal into 3 micro-tasks and schedule specific days for each.",
                "priority": "High",
                "icon": "🎯"
            },
            {
                "category": "Goal Alignment",
                "title": "Progress Reflection Journaling",
                "description": "Tracking subtle internal shifts reinforces new neural pathways and builds confidence.",
                "action_step": "Write a 5-bullet weekly reflection noting synchronicities, intuitive wins, and lessons learned.",
                "priority": "Ongoing",
                "icon": "📓"
            }
        ],
        "spiritual_development_insights": [
            {
                "category": "Spiritual Development",
                "title": "Solar Plexus & Third-Eye Alignment",
                "description": "Harmonizing intuitive clarity (Third Eye) with confident personal execution (Solar Plexus).",
                "action_step": "Perform a 15-minute visualization meditation imagining golden light merging with indigo insight at your center.",
                "priority": "High",
                "icon": "🧘"
            },
            {
                "category": "Spiritual Development",
                "title": "Tarot Archetype Contemplation",
                "description": "Deepening your symbolic vocabulary by integrating archetypal wisdom into daily problem-solving.",
                "action_step": "Draw a single Tarot card each morning and reflect on how its themes manifest throughout your workday.",
                "priority": "Medium",
                "icon": "🃏"
            }
        ],
        "daily_focus_mantra": f"I trust the wisdom of my intuitive compass, ground my energy in purposeful daily action, and step boldly into my highest evolutionary path."
    }



