import os
from dataclasses import dataclass


def _get_int(name: str, default: int) -> int:
    value = os.getenv(name)
    if value is None:
        return default
    return int(value)


def _get_float(name: str, default: float) -> float:
    value = os.getenv(name)
    if value is None:
        return default
    return float(value)


@dataclass(frozen=True)
class Settings:
    cycle_min_len: int = _get_int("CYCLE_MIN_LEN", 3)
    cycle_max_len: int = _get_int("CYCLE_MAX_LEN", 5)
    smurfing_min_unique: int = _get_int("SMURFING_MIN_UNIQUE", 10)
    smurfing_window_hours: int = _get_int("SMURFING_WINDOW_HOURS", 72)
    shell_min_hops: int = _get_int("SHELL_MIN_HOPS", 3)
    shell_max_hops: int = _get_int("SHELL_MAX_HOPS", 6)
    shell_degree_min: int = _get_int("SHELL_DEGREE_MIN", 2)
    shell_degree_max: int = _get_int("SHELL_DEGREE_MAX", 3)
    high_velocity_threshold: int = _get_int("HIGH_VELOCITY_THRESHOLD", 5)
    high_velocity_window_hours: int = _get_int("HIGH_VELOCITY_WINDOW_HOURS", 24)

    score_cycle: float = _get_float("SCORE_CYCLE", 40.0)
    score_smurfing: float = _get_float("SCORE_SMURFING", 35.0)
    score_shell: float = _get_float("SCORE_SHELL", 25.0)
    score_high_velocity: float = _get_float("SCORE_HIGH_VELOCITY", 15.0)
    score_multi_pattern_bonus: float = _get_float("SCORE_MULTI_PATTERN_BONUS", 10.0)
    score_cap: float = _get_float("SCORE_CAP", 100.0)

    cors_origins: str = os.getenv("CORS_ORIGINS", "*")


settings = Settings()
