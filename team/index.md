---
title: Team
nav:
  order: 3
  tooltip: People in the lab
description: "Meet the IRIS Lab team at HKUST, led by Prof. Ahmed Ben Ayed in the Department of Electronic and Computer Engineering."
---

# {% include icon.html icon="fa-solid fa-users" %}Team

The Intelligent Radio and Integrated Systems (IRIS) Laboratory is led by [Prof. Ahmed Ben Ayed](/members/Ahmed_Ben_Ayed.html) in the Department of Electronic and Computer Engineering at The Hong Kong University of Science and Technology (HKUST). The group is currently growing, and prospective students interested in RF circuits and systems, antenna arrays, signal processing, and measurement science are encouraged to reach out. See our [opportunities](/opportunities) page for more details.

{% comment %}
{% include section.html %}
{% endcomment %}

## Principal Investigator

{% include list.html data="members" component="portrait" filter="role == 'principal-investigator'" %}


{% comment %}
{% include section.html %}
{% endcomment %}

## Members

{% include list.html data="members" component="portrait" filter="role != 'principal-investigator' and role != 'alumni'" %}

<div class="join-card">
  <div>
    <h3>Join the team</h3>
    <p>We are recruiting PhD, MPhil and undergraduate researchers in RF circuits, antenna arrays and signal processing. Funding is available for postgraduate students.</p>
  </div>
  <a class="button" href="{{ "opportunities" | relative_url }}">See open positions</a>
</div>

{% comment %}
  Alumni: shown once a member file in _members has "role: alumni" (add a line such as
  "Now at: Company or university" to their page).
{% endcomment %}
{% assign alumni = site.members | where: "role", "alumni" %}
{% if alumni.size > 0 %}

## Alumni

{% include list.html data="members" component="portrait" filter="role == 'alumni'" %}

{% endif %}


